import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  Upload,
  Download,
  Trash2,
  Eye,
  Archive,
  X,
  RefreshCw,
  AlertCircle,
  Sparkles,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import {
  downloadBlob,
  formatBytes,
  percentSaved,
  replaceExtension,
} from '../../utils/format';

const FORMAT_OPTIONS = [
  { value: 'image/webp', label: 'WebP (Smallest)', ext: 'webp' },
  { value: 'image/jpeg', label: 'JPEG (Universal)', ext: 'jpg' },
  { value: 'image/png', label: 'PNG (Lossless)', ext: 'png' },
];

const KB_PRESETS = [20, 50, 100, 200];

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error(`Unsupported image: ${file.name}`));
      img.onload = () => resolve(img);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderToBlob(img, width, height, format, qualityVal) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(img, 0, 0, width, height);
    const q = format === 'image/png' ? undefined : qualityVal;
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Compression failed.'));
        else resolve(blob);
      },
      format,
      q
    );
  });
}

async function compressImageFile(file, { mode, quality, format, maxWidth, targetKb }) {
  const img = await loadImageElement(file);
  let width = img.naturalWidth;
  let height = img.naturalHeight;

  if (maxWidth > 0 && width > maxWidth) {
    const ratio = maxWidth / width;
    width = Math.round(maxWidth);
    height = Math.round(height * ratio);
  }

  // Exact Target-KB Mode (uses lossy JPEG/WebP binary search + gentle resize fallback)
  if (mode === 'target') {
    const effectiveFormat = format === 'image/png' ? 'image/jpeg' : format;
    const targetBytes = Math.max(5, Number(targetKb) || 50) * 1024;
    let scale = 1;
    let bestBlob = null;
    let bestWidth = width;
    let bestHeight = height;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const curW = Math.max(120, Math.round(width * scale));
      const curH = Math.max(120, Math.round(height * scale));
      let low = 0.08;
      let high = 0.94;
      let foundUnder = null;

      for (let step = 0; step < 7; step += 1) {
        const mid = (low + high) / 2;
        const blob = await renderToBlob(img, curW, curH, effectiveFormat, mid);
        if (blob.size <= targetBytes) {
          foundUnder = blob;
          low = mid;
        } else {
          high = mid;
        }
      }

      if (foundUnder) {
        bestBlob = foundUnder;
        bestWidth = curW;
        bestHeight = curH;
        break;
      }

      // Track smallest attempted blob and shrink dimensions slightly for next pass
      const fallback = await renderToBlob(img, curW, curH, effectiveFormat, 0.12);
      if (!bestBlob || fallback.size < bestBlob.size) {
        bestBlob = fallback;
        bestWidth = curW;
        bestHeight = curH;
      }
      if (curW <= 180) break;
      scale *= 0.72;
    }

    const ext = FORMAT_OPTIONS.find((f) => f.value === effectiveFormat)?.ext || 'jpg';
    return {
      blob: bestBlob,
      outUrl: URL.createObjectURL(bestBlob),
      outName: replaceExtension(file.name, ext),
      outSize: bestBlob.size,
      width: bestWidth,
      height: bestHeight,
      origWidth: img.naturalWidth,
      origHeight: img.naturalHeight,
      hitTarget: bestBlob.size <= targetBytes,
    };
  }

  // Standard Quality Mode
  const blob = await renderToBlob(img, width, height, format, quality / 100);
  const ext = FORMAT_OPTIONS.find((f) => f.value === format)?.ext || 'webp';
  return {
    blob,
    outUrl: URL.createObjectURL(blob),
    outName: replaceExtension(file.name, ext),
    outSize: blob.size,
    width,
    height,
    origWidth: img.naturalWidth,
    origHeight: img.naturalHeight,
    hitTarget: true,
  };
}

export default function ImageCompressor({ isPro, onUpgradeClick, onNotify }) {
  const [items, setItems] = useState([]);
  const [mode, setMode] = useState('quality'); // 'quality' | 'target'
  const [quality, setQuality] = useState(78);
  const [targetKb, setTargetKb] = useState(50);
  const [format, setFormat] = useState('image/jpeg');
  const [maxWidth, setMaxWidth] = useState(1920);
  const [isDragging, setIsDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [previewItem, setPreviewItem] = useState(null);
  const inputRef = useRef(null);

  const maxBatch = isPro
    ? SITE_CONFIG.monetization.limits.proBatchImages
    : SITE_CONFIG.monetization.limits.freeBatchImages;

  useEffect(() => {
    return () => {
      items.forEach((it) => {
        if (it.origUrl) URL.revokeObjectURL(it.origUrl);
        if (it.outUrl) URL.revokeObjectURL(it.outUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentSettings = { mode, quality, format, maxWidth, targetKb };

  const processFiles = async (rawFiles) => {
    setError('');
    const valid = Array.from(rawFiles).filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) {
      setError('Please select JPG, PNG, or WebP image files.');
      return;
    }

    const available = maxBatch - items.length;
    if (available <= 0) {
      setError(
        isPro
          ? `Maximum batch limit (${maxBatch} images) reached. Clear some files first.`
          : `Free plan allows up to ${maxBatch} images per batch. Remove one or upgrade to Pro for up to ${SITE_CONFIG.monetization.limits.proBatchImages}.`
      );
      return;
    }

    const selected = valid.slice(0, available);
    if (valid.length > available) {
      onNotify(
        `Added ${selected.length} image(s). Free batch limit is ${maxBatch} — Pro unlocks ${SITE_CONFIG.monetization.limits.proBatchImages}.`
      );
    }

    setProcessing(true);
    try {
      const results = [];
      for (const file of selected) {
        const res = await compressImageFile(file, currentSettings);
        results.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          name: file.name,
          origSize: file.size,
          origUrl: URL.createObjectURL(file),
          ...res,
        });
      }
      setItems((prev) => [...prev, ...results]);
      onNotify(
        mode === 'target'
          ? `Compressed ${results.length} image${results.length > 1 ? 's' : ''} under ${targetKb} KB target.`
          : `Compressed ${results.length} image${results.length > 1 ? 's' : ''}.`
      );
    } catch (err) {
      setError(err.message || 'Could not process one or more images.');
    } finally {
      setProcessing(false);
    }
  };

  const recompressAll = async (overrides = {}) => {
    if (items.length === 0) return;
    setProcessing(true);
    setError('');
    const settings = { ...currentSettings, ...overrides };
    try {
      const updated = [];
      for (const it of items) {
        const res = await compressImageFile(it.file, settings);
        if (it.outUrl) URL.revokeObjectURL(it.outUrl);
        updated.push({ ...it, ...res });
      }
      setItems(updated);
      onNotify('Recompressed all images with updated settings.');
    } catch (err) {
      setError(err.message || 'Failed to recompress images.');
    } finally {
      setProcessing(false);
    }
  };

  const removeItem = (id) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        URL.revokeObjectURL(target.origUrl);
        URL.revokeObjectURL(target.outUrl);
      }
      return prev.filter((i) => i.id !== id);
    });
  };

  const clearAll = () => {
    items.forEach((it) => {
      URL.revokeObjectURL(it.origUrl);
      URL.revokeObjectURL(it.outUrl);
    });
    setItems([]);
    setError('');
  };

  const downloadAllZip = async () => {
    if (items.length === 0) return;
    const zip = new JSZip();
    items.forEach((it, idx) => {
      zip.file(`${idx + 1}-${it.outName}`, it.blob);
    });
    const content = await zip.generateAsync({ type: 'blob' });
    downloadBlob(content, 'skyraor-compressed-images.zip');
    onNotify('Downloaded ZIP archive.');
  };

  const totalOrig = items.reduce((s, i) => s + i.origSize, 0);
  const totalOut = items.reduce((s, i) => s + i.outSize, 0);
  const totalSaved = percentSaved(totalOrig, totalOut);

  return (
    <div>
      <div className="segmented" role="tablist" aria-label="Compression mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'quality'}
          className={`seg-btn ${mode === 'quality' ? 'active' : ''}`}
          onClick={() => setMode('quality')}
        >
          <SlidersHorizontal size={14} /> Quality Slider
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'target'}
          className={`seg-btn ${mode === 'target' ? 'active' : ''}`}
          onClick={() => {
            setMode('target');
            if (format === 'image/png') setFormat('image/jpeg');
          }}
        >
          <Target size={14} /> Exact KB (20KB / 50KB)
        </button>
      </div>

      <div
        className={`dropzone ${isDragging ? 'is-dragging' : ''}`}
        role="button"
        tabIndex={0}
        id="image-dropzone"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          processFiles(e.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files?.length) processFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="dropzone-icon">
          <Upload size={22} />
        </div>
        <strong>
          {mode === 'target'
            ? `Drop photo or signature to compress under ${targetKb} KB`
            : 'Drop images here or click to browse'}
        </strong>
        <span>
          JPG, PNG, or WebP · Up to {maxBatch} images per batch ({isPro ? 'Pro' : 'Free'})
        </span>
      </div>

      {error && (
        <div className="notice error" style={{ marginTop: 14 }}>
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>{error}</div>
        </div>
      )}

      <div className="controls-bar">
        <div className="field">
          <label htmlFor="img-format">Output format</label>
          <select
            id="img-format"
            className="select"
            value={mode === 'target' && format === 'image/png' ? 'image/jpeg' : format}
            onChange={(e) => setFormat(e.target.value)}
          >
            {FORMAT_OPTIONS.filter((opt) => mode !== 'target' || opt.value !== 'image/png').map(
              (opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              )
            )}
          </select>
        </div>

        {mode === 'quality' ? (
          <div className="field">
            <label htmlFor="img-quality" className="tabular">
              Quality: {format === 'image/png' ? 'Lossless' : `${quality}%`}
            </label>
            <input
              id="img-quality"
              type="range"
              className="range-input"
              min="20"
              max="98"
              value={quality}
              disabled={format === 'image/png'}
              onChange={(e) => setQuality(Number(e.target.value))}
            />
          </div>
        ) : (
          <div className="field">
            <label htmlFor="img-target-kb">Target max size (KB)</label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                id="img-target-kb"
                type="number"
                className="input mono"
                style={{ width: 88, height: 38 }}
                min="5"
                max="5000"
                value={targetKb}
                onChange={(e) => setTargetKb(Number(e.target.value))}
              />
              {KB_PRESETS.map((kb) => (
                <button
                  key={kb}
                  type="button"
                  className={`chip-btn tabular ${Number(targetKb) === kb ? 'active-chip' : ''}`}
                  onClick={() => {
                    setTargetKb(kb);
                    if (items.length > 0) recompressAll({ targetKb: kb, mode: 'target' });
                  }}
                >
                  {kb}KB
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="field">
          <label htmlFor="img-width">Max width (px)</label>
          <select
            id="img-width"
            className="select"
            value={maxWidth}
            onChange={(e) => setMaxWidth(Number(e.target.value))}
          >
            <option value={0}>Keep original size</option>
            <option value={2560}>2560 px (2K)</option>
            <option value={1920}>1920 px (Full HD)</option>
            <option value={1280}>1280 px (Web)</option>
            <option value={800}>800 px (Forms / Email)</option>
            <option value={480}>480 px (Passport / Sign)</option>
          </select>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          disabled={items.length === 0 || processing}
          onClick={() => recompressAll()}
        >
          <RefreshCw size={15} />
          {processing ? 'Working…' : 'Apply settings'}
        </button>
      </div>

      {items.length > 0 && (
        <>
          <div className="toolbar-row">
            <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }} className="tabular">
              <strong>{items.length}</strong> image{items.length > 1 ? 's' : ''} ·{' '}
              {formatBytes(totalOrig)} → <strong>{formatBytes(totalOut)}</strong>{' '}
              <span className={`saving-pill ${totalSaved > 0 ? '' : 'neutral'}`}>
                {totalSaved > 0 ? `Saved ${totalSaved}%` : `${Math.abs(totalSaved)}% larger`}
              </span>
            </div>
            <div className="btn-group">
              {items.length > 1 && (
                <button type="button" className="btn btn-primary btn-sm" onClick={downloadAllZip}>
                  <Archive size={14} /> Download ZIP
                </button>
              )}
              <button type="button" className="btn btn-secondary btn-sm" onClick={clearAll}>
                <Trash2 size={14} /> Clear
              </button>
            </div>
          </div>

          <div className="file-list">
            {items.map((it) => {
              const saved = percentSaved(it.origSize, it.outSize);
              return (
                <div key={it.id} className="file-row">
                  <div className="file-row-left">
                    <img src={it.outUrl} alt={it.name} className="file-thumb" />
                    <div className="file-meta">
                      <div className="file-name">{it.outName}</div>
                      <div className="file-stats tabular">
                        <span>
                          {it.width}×{it.height}
                        </span>
                        <span>·</span>
                        <span>
                          {formatBytes(it.origSize)} → <strong>{formatBytes(it.outSize)}</strong>
                        </span>
                        <span className={`saving-pill ${saved > 0 ? '' : 'neutral'}`}>
                          {saved > 0 ? `−${saved}%` : `+${Math.abs(saved)}%`}
                        </span>
                        {mode === 'target' && it.hitTarget && (
                          <span className="saving-pill">≤ {targetKb} KB</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="file-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setPreviewItem(it)}
                      aria-label={`Compare ${it.name}`}
                    >
                      <Eye size={14} /> Compare
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => downloadBlob(it.blob, it.outName)}
                    >
                      <Download size={14} /> Save
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 34, height: 34 }}
                      onClick={() => removeItem(it.id)}
                      aria-label={`Remove ${it.name}`}
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {SITE_CONFIG.monetization.proEnabled && !isPro && (
        <div
          className="notice"
          style={{ marginTop: 18, justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={15} color="var(--warning)" />
            Need to compress 20–50 photos at once? Pro expands batch limits and hides ads.
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onUpgradeClick}>
            See Pro
          </button>
        </div>
      )}

      {previewItem && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Image comparison">
          <div className="modal-card">
            <div className="modal-head">
              <div>
                <h2>Before &amp; After</h2>
                <p className="tabular">
                  {previewItem.name} · {formatBytes(previewItem.origSize)} →{' '}
                  {formatBytes(previewItem.outSize)}
                </p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setPreviewItem(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="compare-grid">
              <div className="compare-pane">
                <div className="stat-label">Original ({formatBytes(previewItem.origSize)})</div>
                <img src={previewItem.origUrl} alt="Original preview" />
              </div>
              <div className="compare-pane">
                <div className="stat-label">Compressed ({formatBytes(previewItem.outSize)})</div>
                <img src={previewItem.outUrl} alt="Compressed preview" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
