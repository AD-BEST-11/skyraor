import { useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  Upload,
  FileText,
  ArrowUp,
  ArrowDown,
  X,
  Download,
  Scissors,
  Layers,
  ImagePlus,
  AlertCircle,
} from 'lucide-react';
import { downloadBlob, formatBytes, parsePageRanges, replaceExtension } from '../../utils/format';

const PAGE_SIZES = {
  fit: null,
  a4: [595.28, 841.89],
  letter: [612, 792],
};

export default function PdfTools({ onNotify }) {
  const [mode, setMode] = useState('merge'); // merge | split | images
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Merge state
  const [pdfFiles, setPdfFiles] = useState([]);
  const mergeInputRef = useRef(null);

  // Split state
  const [splitFile, setSplitFile] = useState(null);
  const [pageRange, setPageRange] = useState('1-2');
  const splitInputRef = useRef(null);

  // Images -> PDF state
  const [imgFiles, setImgFiles] = useState([]);
  const [pageSize, setPageSize] = useState('a4');
  const [margin, setMargin] = useState(24);
  const imgInputRef = useRef(null);

  const switchMode = (next) => {
    setMode(next);
    setError('');
  };

  /* ---------- MERGE ---------- */
  const addPdfFiles = async (fileList) => {
    setError('');
    const valid = Array.from(fileList).filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'));
    if (valid.length === 0) {
      setError('Please select valid PDF files.');
      return;
    }

    setBusy(true);
    try {
      const loaded = [];
      for (const file of valid) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        loaded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          name: file.name,
          size: file.size,
          pages: doc.getPageCount(),
        });
      }
      setPdfFiles((prev) => [...prev, ...loaded]);
    } catch {
      setError('One of the PDF files could not be read. Encrypted PDFs are not supported.');
    } finally {
      setBusy(false);
    }
  };

  const movePdf = (idx, delta) => {
    setPdfFiles((prev) => {
      const next = [...prev];
      const target = idx + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleMerge = async () => {
    if (pdfFiles.length < 2) {
      setError('Add at least 2 PDF files to merge.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const merged = await PDFDocument.create();
      for (const item of pdfFiles) {
        const bytes = await item.file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const outBytes = await merged.save();
      downloadBlob(new Blob([outBytes], { type: 'application/pdf' }), 'snapkit-merged.pdf');
      onNotify(`Merged ${pdfFiles.length} PDFs (${merged.getPageCount()} pages total).`);
    } catch {
      setError('Failed to merge PDFs. Please verify all files are unlocked.');
    } finally {
      setBusy(false);
    }
  };

  /* ---------- SPLIT ---------- */
  const loadSplitFile = async (file) => {
    setError('');
    if (!file || (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf'))) {
      setError('Please pick a single PDF file.');
      return;
    }
    setBusy(true);
    try {
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const pages = doc.getPageCount();
      setSplitFile({ file, name: file.name, size: file.size, pages });
      setPageRange(pages > 1 ? `1-${Math.min(2, pages)}` : '1');
    } catch {
      setError('Could not read that PDF. Make sure it is not password-protected.');
    } finally {
      setBusy(false);
    }
  };

  const handleExtract = async () => {
    if (!splitFile) return;
    setError('');
    let indices = [];
    try {
      indices = parsePageRanges(pageRange, splitFile.pages);
      if (indices.length === 0) throw new Error('Enter at least one page number (e.g. 1-3, 5).');
    } catch (err) {
      setError(err.message);
      return;
    }

    setBusy(true);
    try {
      const bytes = await splitFile.file.arrayBuffer();
      const src = await PDFDocument.load(bytes);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, indices);
      copied.forEach((p) => out.addPage(p));
      const outBytes = await out.save();
      const outName = replaceExtension(splitFile.name, 'extracted.pdf');
      downloadBlob(new Blob([outBytes], { type: 'application/pdf' }), outName);
      onNotify(`Extracted ${indices.length} page${indices.length > 1 ? 's' : ''}.`);
    } catch {
      setError('Could not extract pages from this PDF.');
    } finally {
      setBusy(false);
    }
  };

  /* ---------- IMAGES TO PDF ---------- */
  const addImagesForPdf = (fileList) => {
    setError('');
    const valid = Array.from(fileList).filter(
      (f) => f.type === 'image/jpeg' || f.type === 'image/png'
    );
    if (valid.length === 0) {
      setError('Please select JPG or PNG images.');
      return;
    }
    const added = valid.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      name: file.name,
      size: file.size,
      url: URL.createObjectURL(file),
    }));
    setImgFiles((prev) => [...prev, ...added]);
  };

  const handleImagesToPdf = async () => {
    if (imgFiles.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const pdf = await PDFDocument.create();
      const targetSize = PAGE_SIZES[pageSize];

      for (const item of imgFiles) {
        const bytes = await item.file.arrayBuffer();
        const img =
          item.file.type === 'image/png'
            ? await pdf.embedPng(bytes)
            : await pdf.embedJpg(bytes);

        if (!targetSize) {
          const page = pdf.addPage([img.width, img.height]);
          page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        } else {
          const [pw, ph] = targetSize;
          const availW = pw - margin * 2;
          const availH = ph - margin * 2;
          const scale = Math.min(availW / img.width, availH / img.height);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          const page = pdf.addPage([pw, ph]);
          page.drawImage(img, {
            x: (pw - drawW) / 2,
            y: (ph - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }

      const outBytes = await pdf.save();
      downloadBlob(new Blob([outBytes], { type: 'application/pdf' }), 'snapkit-images.pdf');
      onNotify(`Created PDF with ${imgFiles.length} page${imgFiles.length > 1 ? 's' : ''}.`);
    } catch {
      setError('Failed to embed one or more images into the PDF.');
    } finally {
      setBusy(false);
    }
  };

  const totalMergePages = pdfFiles.reduce((s, f) => s + f.pages, 0);

  return (
    <div>
      <div className="segmented" role="tablist" aria-label="PDF mode">
        <button
          type="button"
          className={`seg-btn ${mode === 'merge' ? 'active' : ''}`}
          onClick={() => switchMode('merge')}
        >
          <Layers size={15} /> Merge PDFs
        </button>
        <button
          type="button"
          className={`seg-btn ${mode === 'split' ? 'active' : ''}`}
          onClick={() => switchMode('split')}
        >
          <Scissors size={15} /> Split / Extract
        </button>
        <button
          type="button"
          className={`seg-btn ${mode === 'images' ? 'active' : ''}`}
          onClick={() => switchMode('images')}
        >
          <ImagePlus size={15} /> Images to PDF
        </button>
      </div>

      {error && (
        <div className="notice error" style={{ marginBottom: 14 }}>
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {mode === 'merge' && (
        <div>
          <div
            className="dropzone"
            role="button"
            tabIndex={0}
            onClick={() => mergeInputRef.current?.click()}
            onKeyDown={(e) => e.key === 'Enter' && mergeInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addPdfFiles(e.dataTransfer.files);
            }}
          >
            <input
              ref={mergeInputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files?.length) addPdfFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <div className="dropzone-icon">
              <Upload size={22} />
            </div>
            <strong>Drop PDF files to merge</strong>
            <span>Reorder files below before combining · Zero watermarks</span>
          </div>

          {pdfFiles.length > 0 && (
            <>
              <div className="file-list">
                {pdfFiles.map((f, idx) => (
                  <div key={f.id} className="file-row">
                    <div className="file-row-left">
                      <div className="file-badge-icon">
                        <FileText size={18} />
                      </div>
                      <div className="file-meta">
                        <div className="file-name">{f.name}</div>
                        <div className="file-stats tabular">
                          <span>{f.pages} page{f.pages > 1 ? 's' : ''}</span>
                          <span>·</span>
                          <span>{formatBytes(f.size)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="file-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 32, height: 32 }}
                        disabled={idx === 0}
                        onClick={() => movePdf(idx, -1)}
                        aria-label="Move up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 32, height: 32 }}
                        disabled={idx === pdfFiles.length - 1}
                        onClick={() => movePdf(idx, 1)}
                        aria-label="Move down"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 32, height: 32 }}
                        onClick={() => setPdfFiles((prev) => prev.filter((x) => x.id !== f.id))}
                        aria-label="Remove file"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="toolbar-row" style={{ marginTop: 18, marginBottom: 0 }}>
                <span style={{ fontSize: 13.5, color: 'var(--text-secondary)' }} className="tabular">
                  {pdfFiles.length} files · <strong>{totalMergePages} total pages</strong>
                </span>
                <div className="btn-group">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setPdfFiles([])}
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busy || pdfFiles.length < 2}
                    onClick={handleMerge}
                  >
                    <Download size={15} />
                    {busy ? 'Merging…' : 'Merge & Download PDF'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {mode === 'split' && (
        <div>
          <div
            className="dropzone"
            role="button"
            tabIndex={0}
            onClick={() => splitInputRef.current?.click()}
            onKeyDown={(e) => e.key === 'Enter' && splitInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              loadSplitFile(e.dataTransfer.files?.[0]);
            }}
          >
            <input
              ref={splitInputRef}
              type="file"
              accept="application/pdf,.pdf"
              hidden
              onChange={(e) => {
                loadSplitFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <div className="dropzone-icon">
              <Scissors size={22} />
            </div>
            <strong>{splitFile ? splitFile.name : 'Choose a PDF to extract pages from'}</strong>
            <span>
              {splitFile
                ? `${splitFile.pages} pages · ${formatBytes(splitFile.size)} (click to replace)`
                : 'Pull out exact pages or custom ranges locally'}
            </span>
          </div>

          {splitFile && (
            <div className="controls-bar" style={{ gridTemplateColumns: '1fr auto' }}>
              <div className="field">
                <label htmlFor="pdf-range">
                  Pages to extract (1–{splitFile.pages}, e.g. <code className="mono">1-3, 5</code>)
                </label>
                <input
                  id="pdf-range"
                  className="input mono"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  placeholder="1-3, 5"
                />
              </div>
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={handleExtract}
              >
                <Download size={15} />
                {busy ? 'Extracting…' : 'Extract PDF'}
              </button>
            </div>
          )}
        </div>
      )}

      {mode === 'images' && (
        <div>
          <div
            className="dropzone"
            role="button"
            tabIndex={0}
            onClick={() => imgInputRef.current?.click()}
            onKeyDown={(e) => e.key === 'Enter' && imgInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addImagesForPdf(e.dataTransfer.files);
            }}
          >
            <input
              ref={imgInputRef}
              type="file"
              accept="image/jpeg,image/png"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files?.length) addImagesForPdf(e.target.files);
                e.target.value = '';
              }}
            />
            <div className="dropzone-icon">
              <ImagePlus size={22} />
            </div>
            <strong>Drop JPG or PNG images to convert into a PDF</strong>
            <span>Great for receipts, notes, scans, and ID sheets</span>
          </div>

          <div className="controls-bar">
            <div className="field">
              <label htmlFor="pdf-page-size">Page size</label>
              <select
                id="pdf-page-size"
                className="select"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value)}
              >
                <option value="a4">A4 (Portrait)</option>
                <option value="letter">US Letter</option>
                <option value="fit">Fit to each image</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="pdf-margin" className="tabular">
                Margin: {pageSize === 'fit' ? '0 pt' : `${margin} pt`}
              </label>
              <input
                id="pdf-margin"
                type="range"
                className="range-input"
                min="0"
                max="56"
                step="4"
                disabled={pageSize === 'fit'}
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
              />
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || imgFiles.length === 0}
              onClick={handleImagesToPdf}
            >
              <Download size={15} />
              {busy ? 'Creating…' : 'Build PDF'}
            </button>
          </div>

          {imgFiles.length > 0 && (
            <div className="file-list">
              {imgFiles.map((it) => (
                <div key={it.id} className="file-row">
                  <div className="file-row-left">
                    <img src={it.url} alt={it.name} className="file-thumb" />
                    <div className="file-meta">
                      <div className="file-name">{it.name}</div>
                      <div className="file-stats tabular">{formatBytes(it.size)}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 32, height: 32 }}
                    onClick={() => {
                      URL.revokeObjectURL(it.url);
                      setImgFiles((prev) => prev.filter((x) => x.id !== it.id));
                    }}
                    aria-label={`Remove ${it.name}`}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
