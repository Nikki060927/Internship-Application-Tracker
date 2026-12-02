/**
 * Shared formatting, date arithmetic, and validation utilities.
 */

export function formatDate(dateString, options = {}) {
  if (!dateString) return 'Not set';
  const parsed = parseLocalDate(dateString);
  if (!parsed || Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  });
}

export function formatShortDate(dateString) {
  if (!dateString) return '';
  const parsed = parseLocalDate(dateString);
  if (!parsed || Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function parseLocalDate(dateString) {
  if (!dateString) return null;
  if (dateString instanceof Date) return dateString;
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }
  return new Date(dateString);
}

export function toISODateString(date) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDaysUntil(dateString, referenceDate = new Date()) {
  const target = parseLocalDate(dateString);
  if (!target) return null;
  const start = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const end = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const diffMs = end.getTime() - start.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatRelativeDays(dateString, referenceDate = new Date()) {
  const days = getDaysUntil(dateString, referenceDate);
  if (days === null) return '';
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  if (days > 1) return `In ${days} days`;
  return `${Math.abs(days)} days ago`;
}

export function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function validateUrl(url) {
  if (!url || !url.trim()) return true;
  try {
    const normalized = url.startsWith('http://') || url.startsWith('https://')
      ? url
      : `https://${url}`;
    new URL(normalized);
    return true;
  } catch {
    return false;
  }
}

export function normalizeUrl(url) {
  if (!url || !url.trim()) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url.trim();
  return `https://${url.trim()}`;
}

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

