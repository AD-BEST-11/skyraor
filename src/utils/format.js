export function formatBytes(bytes, decimals = 1) {
  if (!bytes || bytes <= 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const val = bytes / Math.pow(k, i);
  return `${val.toFixed(i === 0 ? 0 : decimals)} ${sizes[i]}`;
}

export function percentSaved(original, compressed) {
  if (!original || original <= 0) return 0;
  return Math.round(((original - compressed) / original) * 100);
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

export function replaceExtension(filename, newExt) {
  const dot = filename.lastIndexOf('.');
  const base = dot > 0 ? filename.slice(0, dot) : filename;
  return `${base}.${newExt}`;
}

export function parsePageRanges(input, maxPages) {
  const cleaned = input.replace(/\s+/g, '');
  if (!cleaned) return [];
  const pages = [];
  const seen = new Set();
  const parts = cleaned.split(',');

  for (const part of parts) {
    if (!part) continue;
    if (part.includes('-')) {
      const [startRaw, endRaw] = part.split('-');
      const start = Number(startRaw);
      const end = Number(endRaw);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < 1) {
        throw new Error(`Invalid range "${part}". Use numbers like 1-3, 5.`);
      }
      if (start > maxPages || end > maxPages) {
        throw new Error(`Page out of bounds in "${part}". This PDF has ${maxPages} pages.`);
      }
      const step = start <= end ? 1 : -1;
      for (let p = start; step > 0 ? p <= end : p >= end; p += step) {
        if (!seen.has(p)) {
          seen.add(p);
          pages.push(p - 1);
        }
      }
    } else {
      const p = Number(part);
      if (!Number.isInteger(p) || p < 1) {
        throw new Error(`Invalid page number "${part}".`);
      }
      if (p > maxPages) {
        throw new Error(`Page ${p} exceeds total pages (${maxPages}).`);
      }
      if (!seen.has(p)) {
        seen.add(p);
        pages.push(p - 1);
      }
    }
  }
  return pages;
}
