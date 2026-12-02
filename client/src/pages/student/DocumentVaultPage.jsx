import React, { useEffect, useMemo, useState } from 'react';
import {
  FileText,
  UploadCloud,
  Eye,
  Download,
  Pencil,
  Trash2,
  FolderLock,
  Lock,
  Plus,
  ExternalLink,
} from 'lucide-react';
import Button from '../../components/Button';
import SearchFilterBar from '../../components/SearchFilterBar';
import EmptyState from '../../components/EmptyState';
import { PillTag } from '../../components/Badge';
import { ConfirmModal, Modal } from '../../components/Modal';
import {
  FormField,
  SelectInput,
  TextAreaInput,
  TextInput,
} from '../../components/FormField';
import { useStudentData } from '../../hooks/useStudentData';
import { useToast } from '../../hooks/useToast';
import { DOCUMENT_CATEGORIES } from '../../services/studentService';
import { formatDate, formatFileSize } from '../../utils/formatters';
import {
  buildViewableDocumentBlob,
  downloadViewableDocument,
} from '../../utils/fileGenerators';
import './DocumentVaultPage.css';

export default function DocumentVaultPage() {
  const { documents, uploadDocument, renameDocument, deleteDocument } =
    useStudentData();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadMode, setUploadMode] = useState('Resume'); // 'Resume' | 'Other'
  const [uploadForm, setUploadForm] = useState({
    category: 'Resume',
    versionLabel: '',
    title: '',
    description: '',
    file: null,
    fileName: '',
    fileType: 'PDF',
    size: 0,
    fileDataUrl: '',
    previewContent: '',
  });
  const [uploadErrors, setUploadErrors] = useState({});

  const [previewDoc, setPreviewDoc] = useState(null);
  const [previewObjectUrl, setPreviewObjectUrl] = useState('');
  const [renamingDoc, setRenamingDoc] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [renameError, setRenameError] = useState('');
  const [deletingDoc, setDeletingDoc] = useState(null);

  useEffect(() => {
    let active = true;
    let createdUrl = '';
    if (!previewDoc) {
      setPreviewObjectUrl('');
      return undefined;
    }
    buildViewableDocumentBlob(previewDoc).then((blob) => {
      if (!active) return;
      createdUrl = URL.createObjectURL(blob);
      setPreviewObjectUrl(createdUrl);
    });
    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [previewDoc]);

  const resumes = useMemo(
    () =>
      documents
        .filter((d) => d.category === 'Resume')
        .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)),
    [documents]
  );

  const filteredOtherDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents
      .filter((d) => d.category !== 'Resume')
      .filter((d) => {
        if (categoryFilter !== 'All' && d.category !== categoryFilter) {
          return false;
        }
        if (!q) return true;
        return (
          d.title.toLowerCase().includes(q) ||
          d.fileName.toLowerCase().includes(q) ||
          (d.description || '').toLowerCase().includes(q)
        );
      });
  }, [documents, searchQuery, categoryFilter]);

  const filteredResumes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return resumes;
    return resumes.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        (r.versionLabel || '').toLowerCase().includes(q) ||
        r.fileName.toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q)
    );
  }, [resumes, searchQuery]);

  const openUploadModal = (mode) => {
    setUploadMode(mode);
    const nextVersion = `Resume V${resumes.length + 1}`;
    setUploadForm({
      category: mode === 'Resume' ? 'Resume' : 'Certificate',
      versionLabel: mode === 'Resume' ? nextVersion : '',
      title: '',
      description: '',
      file: null,
      fileName: '',
      fileType: 'PDF',
      size: 0,
      fileDataUrl: '',
      previewContent: '',
    });
    setUploadErrors({});
    setUploadModalOpen(true);
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setUploadForm((prev) => ({
        ...prev,
        file,
        fileName: file.name,
        fileType: ext,
        size: file.size,
        fileDataUrl: dataUrl,
        title:
          prev.title ||
          file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
      }));
    };
    reader.readAsDataURL(file);

    setUploadErrors((prev) => {
      const next = { ...prev };
      delete next.file;
      return next;
    });
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!uploadForm.title.trim()) errs.title = 'Document title is required.';
    if (uploadMode === 'Resume' && !uploadForm.versionLabel.trim()) {
      errs.versionLabel = 'Version label (e.g. Resume V4) is required.';
    }
    if (!uploadForm.fileName) {
      errs.file = 'Please select a file to upload.';
    }
    setUploadErrors(errs);
    if (Object.keys(errs).length > 0) return;

    try {
      await uploadDocument({
        category: uploadMode === 'Resume' ? 'Resume' : uploadForm.category,
        versionLabel: uploadForm.versionLabel,
        title: uploadForm.title,
        fileName: uploadForm.fileName,
        fileType: uploadForm.fileType,
        size: uploadForm.size,
        fileDataUrl: uploadForm.fileDataUrl,
        description: uploadForm.description,
      });

      showToast(
        uploadMode === 'Resume'
          ? `Uploaded ${uploadForm.versionLabel}.`
          : `Uploaded "${uploadForm.title}" to vault.`,
        'success'
      );
      setUploadModalOpen(false);
    } catch (err) {
      showToast(err.message || 'Failed to upload document.', 'error');
    }
  };

  const handleDownload = async (doc) => {
    try {
      await downloadViewableDocument(doc);
      showToast(`Downloaded ${doc.fileName}.`, 'info');
    } catch {
      showToast(`Could not download ${doc.fileName}.`, 'error');
    }
  };

  const handleRenameSubmit = (e) => {
    e.preventDefault();
    if (!renameValue.trim()) {
      setRenameError('Document title cannot be empty.');
      return;
    }
    renameDocument(renamingDoc.id, renameValue);
    showToast('Document renamed.', 'success');
    setRenamingDoc(null);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-header-text">
          <h1>Document Vault</h1>
          <p>
            Manage resume versions and store private certificates, transcripts, and
            cover letters.
          </p>
        </div>

        <div className="page-header-actions">
          <Button
            variant="outline"
            icon={Plus}
            onClick={() => openUploadModal('Other')}
          >
            Upload Document
          </Button>
          <Button icon={UploadCloud} onClick={() => openUploadModal('Resume')}>
            New Resume Version
          </Button>
        </div>
      </div>

      {/* Private Account Notice */}
      <div className="vault-privacy-banner">
        <Lock size={16} className="vault-privacy-icon" aria-hidden="true" />
        <span>
          <strong>Private Workspace:</strong> All documents and resume versions are
          isolated to your student account and are never accessible to administrators.
        </span>
      </div>

      <SearchFilterBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search resumes or documents by title, filename, or notes..."
        filters={[
          {
            key: 'category',
            label: 'Filter document category',
            value: categoryFilter,
            onChange: setCategoryFilter,
            options: ['All', ...DOCUMENT_CATEGORIES].map((cat) => ({
              value: cat,
              label: cat === 'All' ? 'All Other Categories' : cat,
            })),
          },
        ]}
      />

      {/* Resume Versions Section */}
      <section className="vault-section">
        <div className="vault-section-header">
          <div>
            <h2>Resume Versions ({filteredResumes.length})</h2>
            <p>Tailored versions tracked by upload date and role focus</p>
          </div>
        </div>

        {filteredResumes.length === 0 ? (
          <EmptyState
            compact
            icon={FileText}
            title="No resume versions found"
            description="Upload Resume V1, V2, or role-specific versions to keep every tailored copy organized."
            action={
              <Button size="sm" icon={UploadCloud} onClick={() => openUploadModal('Resume')}>
                Upload Resume Version
              </Button>
            }
          />
        ) : (
          <div className="cards-grid">
            {filteredResumes.map((doc) => (
              <article key={doc.id} className="doc-card doc-card-resume">
                <div className="doc-card-top">
                  <PillTag tone="accent">{doc.versionLabel || 'Resume'}</PillTag>
                  <span className="doc-file-meta-pill">
                    {doc.fileType} &middot; {formatFileSize(doc.size)}
                  </span>
                </div>

                <div>
                  <h3 className="doc-card-title">{doc.title}</h3>
                  <p className="doc-card-filename truncate">{doc.fileName}</p>
                </div>

                {doc.description && (
                  <p className="doc-card-desc">{doc.description}</p>
                )}

                <div className="doc-card-date">
                  Uploaded {formatDate(doc.uploadedAt)}
                </div>

                <div className="doc-card-actions">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Eye}
                    onClick={() => setPreviewDoc(doc)}
                  >
                    Preview
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Download}
                    onClick={() => handleDownload(doc)}
                  >
                    Download
                  </Button>
                  <div className="doc-icon-group">
                    <button
                      type="button"
                      className="card-icon-btn"
                      onClick={() => {
                        setRenamingDoc(doc);
                        setRenameValue(doc.title);
                        setRenameError('');
                      }}
                      aria-label={`Rename ${doc.title}`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="card-icon-btn card-icon-btn-danger"
                      onClick={() => setDeletingDoc(doc)}
                      aria-label={`Delete ${doc.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Other Documents Section */}
      <section className="vault-section">
        <div className="vault-section-header">
          <div>
            <h2>Supporting Documents ({filteredOtherDocs.length})</h2>
            <p>
              Certificates, cover letters, academic transcripts, ID proofs, and other
              files
            </p>
          </div>
        </div>

        {filteredOtherDocs.length === 0 ? (
          <EmptyState
            compact
            icon={FolderLock}
            title="No supporting documents match"
            description="Upload certificates, transcripts, cover letters, or clear your active filter."
            action={
              <Button size="sm" icon={Plus} onClick={() => openUploadModal('Other')}>
                Upload Document
              </Button>
            }
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Category</th>
                  <th>Type &amp; Size</th>
                  <th>Upload Date</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOtherDocs.map((doc) => (
                  <tr key={doc.id}>
                    <td>
                      <div className="doc-table-name">
                        <strong>{doc.title}</strong>
                        <span>{doc.fileName}</span>
                      </div>
                    </td>
                    <td>
                      <PillTag tone="info">{doc.category}</PillTag>
                    </td>
                    <td>
                      {doc.fileType} &middot; {formatFileSize(doc.size)}
                    </td>
                    <td>{formatDate(doc.uploadedAt)}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="card-icon-btn"
                          onClick={() => setPreviewDoc(doc)}
                          aria-label={`Preview ${doc.title}`}
                          title="Preview"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          className="card-icon-btn"
                          onClick={() => handleDownload(doc)}
                          aria-label={`Download ${doc.title}`}
                          title="Download"
                        >
                          <Download size={15} />
                        </button>
                        <button
                          type="button"
                          className="card-icon-btn"
                          onClick={() => {
                            setRenamingDoc(doc);
                            setRenameValue(doc.title);
                            setRenameError('');
                          }}
                          aria-label={`Rename ${doc.title}`}
                          title="Rename"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="card-icon-btn card-icon-btn-danger"
                          onClick={() => setDeletingDoc(doc)}
                          aria-label={`Delete ${doc.title}`}
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Upload Modal */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title={
          uploadMode === 'Resume'
            ? 'Upload New Resume Version'
            : 'Upload Document to Vault'
        }
        subtitle="Files are stored privately in your student account."
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setUploadModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="vault-upload-form">
              Save to Vault
            </Button>
          </>
        }
      >
        <form
          id="vault-upload-form"
          className="app-modal-form"
          onSubmit={handleUploadSubmit}
          noValidate
        >
          {uploadMode === 'Resume' ? (
            <div className="form-grid-2">
              <FormField
                label="Version Label"
                htmlFor="doc-version"
                required
                error={uploadErrors.versionLabel}
              >
                <TextInput
                  id="doc-version"
                  value={uploadForm.versionLabel}
                  onChange={(e) =>
                    setUploadForm({ ...uploadForm, versionLabel: e.target.value })
                  }
                  placeholder="Resume V4"
                  hasError={Boolean(uploadErrors.versionLabel)}
                />
              </FormField>

              <FormField
                label="Resume Title"
                htmlFor="doc-title"
                required
                error={uploadErrors.title}
              >
                <TextInput
                  id="doc-title"
                  value={uploadForm.title}
                  onChange={(e) =>
                    setUploadForm({ ...uploadForm, title: e.target.value })
                  }
                  placeholder="e.g., Backend Engineering Focus"
                  hasError={Boolean(uploadErrors.title)}
                />
              </FormField>
            </div>
          ) : (
            <div className="form-grid-2">
              <FormField label="Document Category" htmlFor="doc-category">
                <SelectInput
                  id="doc-category"
                  value={uploadForm.category}
                  onChange={(e) =>
                    setUploadForm({ ...uploadForm, category: e.target.value })
                  }
                  options={DOCUMENT_CATEGORIES}
                />
              </FormField>

              <FormField
                label="Document Title"
                htmlFor="doc-other-title"
                required
                error={uploadErrors.title}
              >
                <TextInput
                  id="doc-other-title"
                  value={uploadForm.title}
                  onChange={(e) =>
                    setUploadForm({ ...uploadForm, title: e.target.value })
                  }
                  placeholder="e.g., Fall 2026 Transcript"
                  hasError={Boolean(uploadErrors.title)}
                />
              </FormField>
            </div>
          )}

          <FormField
            label="Select File"
            htmlFor="vault-file-input"
            required
            error={uploadErrors.file}
          >
            <label htmlFor="vault-file-input" className="jd-upload-dropzone">
              <UploadCloud size={22} />
              <span>
                {uploadForm.fileName
                  ? `${uploadForm.fileName} (${formatFileSize(uploadForm.size)})`
                  : 'Choose a PDF, DOCX, PNG, or JPG file'}
              </span>
              <small>Click to browse from your device</small>
              <input
                id="vault-file-input"
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt"
                onChange={handleFilePick}
                className="sr-only-input"
              />
            </label>
          </FormField>

          <FormField label="Description / Notes" htmlFor="doc-desc">
            <TextAreaInput
              id="doc-desc"
              value={uploadForm.description}
              onChange={(e) =>
                setUploadForm({ ...uploadForm, description: e.target.value })
              }
              placeholder="What roles or applications is this version tailored for?"
              rows={3}
            />
          </FormField>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || 'Document Preview'}
        subtitle={
          previewDoc
            ? `${previewDoc.fileName} • ${previewDoc.fileType} • ${formatFileSize(
                previewDoc.size
              )}`
            : ''
        }
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setPreviewDoc(null)}>
              Close
            </Button>
            {previewObjectUrl && (
              <a
                href={previewObjectUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline btn-md"
              >
                <ExternalLink size={16} aria-hidden="true" />
                <span>Open in New Tab</span>
              </a>
            )}
            {previewDoc && (
              <Button icon={Download} onClick={() => handleDownload(previewDoc)}>
                Download File
              </Button>
            )}
          </>
        }
      >
        {previewDoc && (
          <div className="doc-preview-box">
            <div className="doc-preview-meta">
              <span>
                Category:{' '}
                <strong>{previewDoc.versionLabel || previewDoc.category}</strong>
              </span>
              <span>
                Uploaded: <strong>{formatDate(previewDoc.uploadedAt)}</strong>
              </span>
            </div>

            {previewObjectUrl && previewDoc.fileType === 'PDF' ? (
              <iframe
                src={previewObjectUrl}
                title={previewDoc.title}
                className="doc-preview-frame"
              />
            ) : previewObjectUrl &&
              ['PNG', 'JPG', 'JPEG', 'WEBP'].includes(
                (previewDoc.fileType || '').toUpperCase()
              ) ? (
              <div className="doc-preview-img-wrap">
                <img
                  src={previewObjectUrl}
                  alt={previewDoc.title}
                  className="doc-preview-image"
                />
              </div>
            ) : (
              <pre className="doc-preview-content">
                {previewDoc.previewContent ||
                  `Ready to download: ${previewDoc.fileName}`}
              </pre>
            )}
          </div>
        )}
      </Modal>

      {/* Rename Modal */}
      <Modal
        isOpen={Boolean(renamingDoc)}
        onClose={() => setRenamingDoc(null)}
        title="Rename Document"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setRenamingDoc(null)}>
              Cancel
            </Button>
            <Button type="submit" form="rename-doc-form">
              Save Name
            </Button>
          </>
        }
      >
        <form id="rename-doc-form" onSubmit={handleRenameSubmit} noValidate>
          <FormField label="Document Title" htmlFor="rename-input" required error={renameError}>
            <TextInput
              id="rename-input"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              hasError={Boolean(renameError)}
            />
          </FormField>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deletingDoc)}
        onClose={() => setDeletingDoc(null)}
        onConfirm={() => {
          if (deletingDoc) {
            deleteDocument(deletingDoc.id);
            showToast(`Removed "${deletingDoc.title}" from vault.`, 'info');
            setDeletingDoc(null);
          }
        }}
        title="Delete Document"
        message={
          deletingDoc
            ? `Permanently delete "${deletingDoc.title}" (${deletingDoc.fileName}) from your Document Vault?`
            : ''
        }
        confirmLabel="Delete Document"
      />
    </div>
  );
}

