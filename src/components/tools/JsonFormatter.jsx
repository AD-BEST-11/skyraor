import { useState } from 'react';
import {
  Braces,
  Minimize2,
  Copy,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ArrowDownAZ,
  FileCode2,
} from 'lucide-react';
import { copyToClipboard, downloadBlob, formatBytes } from '../../utils/format';

const SAMPLE_JSON = JSON.stringify(
  {
    site: 'SnapKit',
    private: true,
    pricing: { free: 0, proMonthly: 5, currency: 'USD' },
    tools: ['image-compressor', 'pdf-tools', 'qr-generator', 'json-formatter'],
    meta: { version: '1.0.0', launched: 2026 },
  },
  null,
  2
);

function sortObjectKeys(val) {
  if (Array.isArray(val)) return val.map(sortObjectKeys);
  if (val !== null && typeof val === 'object') {
    return Object.keys(val)
      .sort((a, b) => a.localeCompare(b))
      .reduce((acc, k) => {
        acc[k] = sortObjectKeys(val[k]);
        return acc;
      }, {});
  }
  return val;
}

export default function JsonFormatter({ onNotify }) {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState('2');
  const [status, setStatus] = useState({ type: 'ok', message: 'Valid JSON' });

  const parseOrFail = () => {
    try {
      const parsed = JSON.parse(input);
      return { ok: true, parsed };
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
      return { ok: false, error: err };
    }
  };

  const resolveIndent = () => (indent === 'tab' ? '\t' : Number(indent));

  const formatJson = () => {
    const res = parseOrFail();
    if (!res.ok) return;
    const out = JSON.stringify(res.parsed, null, resolveIndent());
    setInput(out);
    setStatus({
      type: 'ok',
      message: `Valid JSON formatted · ${formatBytes(new Blob([out]).size)}`,
    });
  };

  const minifyJson = () => {
    const res = parseOrFail();
    if (!res.ok) return;
    const out = JSON.stringify(res.parsed);
    setInput(out);
    setStatus({
      type: 'ok',
      message: `Valid JSON · Minified · ${formatBytes(new Blob([out]).size)}`,
    });
  };

  const sortKeys = () => {
    const res = parseOrFail();
    if (!res.ok) return;
    const sorted = sortObjectKeys(res.parsed);
    const out = JSON.stringify(sorted, null, resolveIndent());
    setInput(out);
    setStatus({ type: 'ok', message: 'Keys sorted alphabetically.' });
  };

  const escapeString = () => {
    if (!input) return;
    setInput(JSON.stringify(input));
    setStatus({ type: 'ok', message: 'Escaped as JSON string literal.' });
  };

  const unescapeString = () => {
    try {
      const unescaped = JSON.parse(input);
      if (typeof unescaped === 'string') {
        setInput(unescaped);
        setStatus({ type: 'ok', message: 'Unescaped string content.' });
      } else {
        setStatus({ type: 'error', message: 'Input is not a quoted JSON string literal.' });
      }
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    }
  };

  const handleCopy = async () => {
    if (!input) return;
    await copyToClipboard(input);
    onNotify('Copied JSON to clipboard.');
  };

  const handleDownload = () => {
    if (!input) return;
    downloadBlob(new Blob([input], { type: 'application/json' }), 'formatted.json');
    onNotify('Downloaded formatted.json.');
  };

  const lineCount = input ? input.split('\n').length : 0;

  return (
    <div>
      <div className="toolbar-row">
        <div className="btn-group">
          <select
            aria-label="Indentation"
            className="select"
            style={{ width: 'auto', height: 34, padding: '0 10px' }}
            value={indent}
            onChange={(e) => setIndent(e.target.value)}
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tab</option>
          </select>
          <button type="button" className="btn btn-primary btn-sm" onClick={formatJson}>
            <Braces size={14} /> Format
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={minifyJson}>
            <Minimize2 size={14} /> Minify
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={sortKeys}>
            <ArrowDownAZ size={14} /> Sort keys
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={escapeString}>
            Escape
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={unescapeString}>
            Unescape
          </button>
        </div>

        <div className="btn-group">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setInput(SAMPLE_JSON);
              setStatus({ type: 'ok', message: 'Loaded sample JSON.' });
            }}
          >
            <FileCode2 size={14} /> Sample
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopy}>
            <Copy size={14} /> Copy
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleDownload}>
            <Download size={14} /> Save
          </button>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 34, height: 34 }}
            aria-label="Clear editor"
            onClick={() => {
              setInput('');
              setStatus({ type: 'ok', message: 'Cleared.' });
            }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <textarea
        id="json-editor"
        className="textarea mono"
        style={{ minHeight: 320, fontSize: 13.5 }}
        spellCheck="false"
        value={input}
        onChange={(e) => {
          const val = e.target.value;
          setInput(val);
          if (!val.trim()) {
            setStatus({ type: 'ok', message: 'Ready — paste JSON to validate.' });
            return;
          }
          try {
            JSON.parse(val);
            setStatus({ type: 'ok', message: 'Valid JSON' });
          } catch (err) {
            setStatus({ type: 'error', message: err.message });
          }
        }}
        placeholder='Paste JSON here, e.g. {"hello": "world"}'
      />

      <div
        className={`notice ${status.type === 'error' ? 'error' : 'success'}`}
        style={{ marginTop: 12, justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          {status.type === 'error' ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
          <span className="mono" style={{ fontSize: 13 }}>
            {status.message}
          </span>
        </span>
        <span className="tabular" style={{ fontSize: 12.5, opacity: 0.85 }}>
          {lineCount} {lineCount === 1 ? 'line' : 'lines'} · {input.length} chars
        </span>
      </div>
    </div>
  );
}
