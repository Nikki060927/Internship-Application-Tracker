/**
 * Generates genuine binary files (PDF 1.4, PNG image, DOCX OOXML) for seeded
 * documents, and serves exact uploaded Data URLs when available.
 */

function toAsciiSafe(str) {
  return String(str || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E\n]/g, ' ');
}

function escapePdfLiteral(str) {
  return toAsciiSafe(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapTextLines(text, maxChars = 84) {
  const output = [];
  const paragraphs = toAsciiSafe(text).split(/\r?\n/);
  paragraphs.forEach((para) => {
    const trimmed = para.trimEnd();
    if (!trimmed) {
      output.push('');
      return;
    }
    const words = trimmed.split(/\s+/);
    let line = '';
    words.forEach((word) => {
      if (!line) {
        line = word;
      } else if (line.length + 1 + word.length <= maxChars) {
        line += ` ${word}`;
      } else {
        output.push(line);
        line = word;
      }
    });
    if (line) output.push(line);
  });
  return output;
}

/**
 * Builds a spec-compliant PDF 1.4 Blob with accurate byte-offset xref table.
 */
export function buildValidPdfBlob({ title, subtitle, body }) {
  const encoder = new TextEncoder();
  const safeTitle = escapePdfLiteral(title || 'Document');
  const safeSubtitle = escapePdfLiteral(subtitle || '');
  const lines = wrapTextLines(body || '', 82).slice(0, 38);

  const ops = [];
  ops.push('BT');
  ops.push('/F2 17 Tf');
  ops.push('54 740 Td');
  ops.push(`(${safeTitle}) Tj`);
  if (safeSubtitle) {
    ops.push('/F1 10 Tf');
    ops.push('0 -20 Td');
    ops.push(`(${safeSubtitle}) Tj`);
    ops.push('0 -18 Td');
  } else {
    ops.push('0 -24 Td');
  }
  ops.push('/F1 11 Tf');
  lines.forEach((line, idx) => {
    if (idx > 0) {
      ops.push('0 -16 Td');
    }
    ops.push(`(${escapePdfLiteral(line)}) Tj`);
  });
  ops.push('ET');

  const streamContent = ops.join('\n');
  const streamByteLen = encoder.encode(streamContent).length;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamByteLen} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  const header = '%PDF-1.4\n';
  const chunks = [encoder.encode(header)];
  let offset = chunks[0].length;
  const offsets = [0];

  objects.forEach((objStr) => {
    offsets.push(offset);
    const bytes = encoder.encode(objStr);
    chunks.push(bytes);
    offset += bytes.length;
  });

  const xrefStart = offset;
  const xrefLines = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`];
  for (let i = 1; i < offsets.length; i += 1) {
    xrefLines.push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  xrefLines.push(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
  );

  chunks.push(encoder.encode(xrefLines.join('')));
  return new Blob(chunks, { type: 'application/pdf' });
}

/* ---------- Valid PNG Generator via Canvas ---------- */
export function buildValidPngBlob({ title, subtitle, body }) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, canvas.width, 110);

    ctx.fillStyle = '#4F46E5';
    ctx.fillRect(0, 110, canvas.width, 8);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(toAsciiSafe(title || 'InternTrack Document'), 44, 62);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '16px sans-serif';
    ctx.fillText(toAsciiSafe(subtitle || 'Verified Document Vault Record'), 44, 90);

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.fillRect(44, 152, 812, 340);
    ctx.strokeRect(44, 152, 812, 340);

    ctx.fillStyle = '#0F172A';
    ctx.font = '19px sans-serif';
    const lines = wrapTextLines(body || '', 68).slice(0, 10);
    lines.forEach((line, idx) => {
      ctx.fillText(line, 72, 208 + idx * 30);
    });

    canvas.toBlob((blob) => {
      resolve(blob || new Blob([], { type: 'image/png' }));
    }, 'image/png');
  });
}

/* ---------- Valid Store-Only ZIP / DOCX Generator ---------- */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function escapeXml(str) {
  return toAsciiSafe(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createStoreZip(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  entries.forEach((entry) => {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = encoder.encode(entry.content);
    const crc = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  });

  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

export function buildValidDocxBlob({ title, subtitle, body }) {
  const paragraphs = [title, subtitle, '', ...toAsciiSafe(body).split(/\r?\n/)]
    .filter((l) => l !== undefined && l !== null)
    .map(
      (line) =>
        `<w:p><w:r><w:t xml:space="preserve">${escapeXml(line)}</w:t></w:r></w:p>`
    )
    .join('');

  const contentTypesXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '</Types>';

  const relsXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '</Relationships>';

  const documentXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    `<w:body>${paragraphs}</w:body>` +
    '</w:document>';

  return createStoreZip([
    { name: '[Content_Types].xml', content: contentTypesXml },
    { name: '_rels/.rels', content: relsXml },
    { name: 'word/document.xml', content: documentXml },
  ]);
}

export async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function buildViewableDocumentBlob(doc) {
  if (doc.fileDataUrl) {
    return dataUrlToBlob(doc.fileDataUrl);
  }

  const ext = (doc.fileType || doc.fileName?.split('.').pop() || 'PDF').toUpperCase();
  const payload = {
    title: doc.versionLabel ? `${doc.versionLabel} - ${doc.title}` : doc.title,
    subtitle: `${doc.category || 'Document'} | Uploaded ${doc.uploadedAt || ''}`,
    body: doc.previewContent || doc.description || doc.title,
  };

  if (ext === 'PNG' || ext === 'JPG' || ext === 'JPEG') {
    return buildValidPngBlob(payload);
  }
  if (ext === 'DOCX' || ext === 'DOC') {
    return buildValidDocxBlob(payload);
  }
  if (ext === 'TXT') {
    return new Blob([`${payload.title}\n${payload.subtitle}\n\n${payload.body}`], {
      type: 'text/plain;charset=utf-8',
    });
  }
  return buildValidPdfBlob(payload);
}

export async function downloadViewableDocument(doc) {
  const blob = await buildViewableDocumentBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = doc.fileName || 'document.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

