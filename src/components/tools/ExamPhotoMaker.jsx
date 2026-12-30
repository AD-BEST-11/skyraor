import { useEffect, useRef, useState } from 'react';
import { Upload, Download, AlertCircle, CheckCircle2 } from 'lucide-react';
import { downloadBlob, formatBytes } from '../../utils/format';

const PRESETS = [
  { id: 'passport', label: 'Passport Photo (3.5×4.5 cm)', w: 413, h: 531, defaultKb: 50 },
  { id: 'signature', label: 'Signature (4×2 cm)', w: 472, h: 236, defaultKb: 20 },
  { id: 'square', label: 'Square ID (1:1)', w: 500, h: 500, defaultKb: 50 },
];

function loadImg(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => resolve(img);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function drawExamCanvas(canvas, img, { w, h, addStrip, fullName, photoDate, bgColor }) {
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  const stripH = addStrip ? Math.round(h * 0.16) : 0;
  const imgAreaH = h - stripH;

  // Cover-fit image cleanly inside imgAreaH
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const areaRatio = w / imgAreaH;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > areaRatio) {
    sw = img.naturalHeight * areaRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / areaRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, imgAreaH);

  if (addStrip) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, imgAreaH, w, stripH);
    ctx.strokeStyle = '#d4d4d8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, imgAreaH);
    ctx.lineTo(w, imgAreaH);
    ctx.stroke();

    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const hasName = Boolean(fullName.trim());
    const hasDate = Boolean(photoDate.trim());
    const fontSize = Math.max(12, Math.round(stripH * 0.3));
    ctx.font = `700 ${fontSize}px sans-serif`;

    if (hasName && hasDate) {
      ctx.fillText(fullName.trim().toUpperCase(), w / 2, imgAreaH + stripH * 0.34, w - 16);
      ctx.font = `600 ${Math.max(11, Math.round(stripH * 0.27))}px sans-serif`;
      ctx.fillText(`DOP: ${photoDate.trim()}`, w / 2, imgAreaH + stripH * 0.72, w - 16);
    } else if (hasName || hasDate) {
      const txt = hasName ? fullName.trim().toUpperCase() : `DOP: ${photoDate.trim()}`;
      ctx.fillText(txt, w / 2, imgAreaH + stripH / 2, w - 16);
    }
  }
}

export default function ExamPhotoMaker({ onNotify }) {
  const [presetId, setPresetId] = useState('passport');
  const [targetKb, setTargetKb] = useState(50);
  const [addStrip, setAddStrip] = useState(true);
  const [fullName, setFullName] = useState('AARAV MEHTA');
  const [photoDate, setPhotoDate] = useState(() => {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}-${mm}-${d.getFullYear()}`;
  });
  const [bgColor, setBgColor] = useState('#ffffff');
  const [imgEl, setImgEl] = useState(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const canvasRef = useRef(null);
  const inputRef = useRef(null);
  const preset = PRESETS.find((p) => p.id === presetId) || PRESETS[0];

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    drawExamCanvas(canvasRef.current, imgEl, {
      w: preset.w,
      h: preset.h,
      addStrip: presetId === 'passport' && addStrip,
      fullName,
      photoDate,
      bgColor,
    });
  }, [imgEl, preset, presetId, addStrip, fullName, photoDate, bgColor]);

  const handleFile = async (file) => {
    setError('');
    if (!file || !file.type.startsWith('image/')) {
      setError('Please select a JPG, PNG, or WebP photo.');
      return;
    }
    try {
      const loaded = await loadImg(file);
      setImgEl(loaded);
      setFileName(file.name);
      onNotify('Photo loaded — preview updated.');
    } catch (err) {
      setError(err.message);
    }
  };

  const exportUnderKb = async () => {
    if (!canvasRef.current || !imgEl) return;
    setBusy(true);
    setError('');
    try {
      const targetBytes = Math.max(5, Number(targetKb) || 50) * 1024;
      const toJpgBlob = (q) =>
        new Promise((res) => canvasRef.current.toBlob((b) => res(b), 'image/jpeg', q));

      let low = 0.1;
      let high = 0.95;
      let best = null;
      for (let i = 0; i < 8; i += 1) {
        const mid = (low + high) / 2;
        const b = await toJpgBlob(mid);
        if (b && b.size <= targetBytes) {
          best = b;
          low = mid;
        } else {
          high = mid;
        }
      }
      if (!best) best = await toJpgBlob(0.12);
      const outName = `${presetId}-${targetKb}kb.jpg`;
      downloadBlob(best, outName);
      onNotify(`Saved ${outName} (${formatBytes(best.size)}).`);
    } catch {
      setError('Could not export JPEG. Try another image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="two-col-tool">
      <div style={{ display: 'grid', gap: 14 }}>
        <div
          className="dropzone"
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files?.[0]);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={(e) => {
              if (e.target.files?.[0]) handleFile(e.target.files[0]);
              e.target.value = '';
            }}
          />
          <div className="dropzone-icon">
            <Upload size={22} />
          </div>
          <strong>{fileName || 'Upload photo or signature'}</strong>
          <span>Ideal for SSC, UPSC, JEE, NEET, IBPS &amp; passport portals</span>
        </div>

        {error && (
          <div className="notice error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="controls-bar" style={{ margin: 0 }}>
          <div className="field">
            <label htmlFor="exam-preset">Document type</label>
            <select
              id="exam-preset"
              className="select"
              value={presetId}
              onChange={(e) => {
                const next = e.target.value;
                setPresetId(next);
                const found = PRESETS.find((p) => p.id === next);
                if (found) setTargetKb(found.defaultKb);
              }}
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="exam-kb">Max file size (KB)</label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                id="exam-kb"
                type="number"
                min="5"
                max="1000"
                className="input mono"
                style={{ width: 84, height: 38 }}
                value={targetKb}
                onChange={(e) => setTargetKb(Number(e.target.value))}
              />
              {[20, 50, 100].map((kb) => (
                <button
                  key={kb}
                  type="button"
                  className={`chip-btn tabular ${Number(targetKb) === kb ? 'active-chip' : ''}`}
                  onClick={() => setTargetKb(kb)}
                >
                  {kb}KB
                </button>
              ))}
            </div>
          </div>
        </div>

        {presetId === 'passport' && (
          <>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={addStrip}
                onChange={(e) => setAddStrip(e.target.checked)}
              />
              Add Name &amp; Date of Photo (DOP) strip at bottom
            </label>

            {addStrip && (
              <div className="controls-bar" style={{ margin: 0, gridTemplateColumns: '1fr 1fr' }}>
                <div className="field">
                  <label htmlFor="exam-name">Candidate name</label>
                  <input
                    id="exam-name"
                    className="input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
                <div className="field">
                  <label htmlFor="exam-date">Date on photo (DD-MM-YYYY)</label>
                  <input
                    id="exam-date"
                    className="input mono"
                    value={photoDate}
                    onChange={(e) => setPhotoDate(e.target.value)}
                    placeholder="30-12-2026"
                  />
                </div>
              </div>
            )}
          </>
        )}

        <div className="field">
          <label htmlFor="exam-bg">Background fill</label>
          <select
            id="exam-bg"
            className="select"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
          >
            <option value="#ffffff">White (#FFFFFF)</option>
            <option value="#eef6ff">Light Blue</option>
          </select>
        </div>
      </div>

      <div className="qr-preview-box">
        <div className="stat-label tabular">
          Live output ({preset.w}×{preset.h} px · ≤ {targetKb} KB JPG)
        </div>
        <div className="qr-frame" style={{ minHeight: 220, minWidth: 180 }}>
          {imgEl ? (
            <canvas
              ref={canvasRef}
              style={{ maxHeight: 280, width: 'auto', maxWidth: '100%' }}
              aria-label="Exam photo preview"
            />
          ) : (
            <div style={{ padding: 28, textAlign: 'center', fontSize: 13.5, color: 'var(--text-muted)' }}>
              Upload a photo on the left to preview
            </div>
          )}
        </div>
        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={!imgEl || busy}
          onClick={exportUnderKb}
        >
          <Download size={15} /> {busy ? 'Compressing…' : `Download ≤ ${targetKb} KB JPG`}
        </button>
        {imgEl && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--success)' }}>
            <CheckCircle2 size={14} /> 100% private — processed on your device
          </div>
        )}
      </div>
    </div>
  );
}
