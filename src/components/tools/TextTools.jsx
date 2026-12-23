import { useMemo, useState } from 'react';
import { Copy, RotateCcw, Trash2 } from 'lucide-react';
import { copyToClipboard } from '../../utils/format';

const toWords = (str) =>
  str
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

const TRANSFORMS = [
  { id: 'upper', label: 'UPPERCASE', fn: (t) => t.toUpperCase() },
  { id: 'lower', label: 'lowercase', fn: (t) => t.toLowerCase() },
  {
    id: 'title',
    label: 'Title Case',
    fn: (t) =>
      t
        .toLowerCase()
        .replace(/\b([a-z])/g, (m) => m.toUpperCase()),
  },
  {
    id: 'sentence',
    label: 'Sentence case',
    fn: (t) =>
      t
        .toLowerCase()
        .replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase()),
  },
  {
    id: 'camel',
    label: 'camelCase',
    fn: (t) => {
      const w = toWords(t).map((x) => x.toLowerCase());
      return w.map((x, i) => (i === 0 ? x : x[0].toUpperCase() + x.slice(1))).join('');
    },
  },
  {
    id: 'snake',
    label: 'snake_case',
    fn: (t) => toWords(t).map((x) => x.toLowerCase()).join('_'),
  },
  {
    id: 'kebab',
    label: 'kebab-case',
    fn: (t) => toWords(t).map((x) => x.toLowerCase()).join('-'),
  },
  {
    id: 'slug',
    label: 'URL slug',
    fn: (t) =>
      t
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, ''),
  },
  {
    id: 'spaces',
    label: 'Clean extra spaces',
    fn: (t) =>
      t
        .split('\n')
        .map((line) => line.replace(/[ \t]+/g, ' ').trim())
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim(),
  },
  {
    id: 'dedupe',
    label: 'Remove duplicate lines',
    fn: (t) => {
      const seen = new Set();
      return t
        .split('\n')
        .filter((line) => {
          const key = line.trim();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .join('\n');
    },
  },
  {
    id: 'sortAsc',
    label: 'Sort lines A–Z',
    fn: (t) => t.split('\n').sort((a, b) => a.localeCompare(b)).join('\n'),
  },
  {
    id: 'sortDesc',
    label: 'Sort lines Z–A',
    fn: (t) => t.split('\n').sort((a, b) => b.localeCompare(a)).join('\n'),
  },
];

export default function TextTools({ onNotify }) {
  const [text, setText] = useState(
    'Welcome to SnapKit! Paste any draft, caption, or list here to count words, clean spaces, or change case in a single click.'
  );
  const [history, setHistory] = useState([]);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const sentences = trimmed ? (trimmed.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
    const readMin = words === 0 ? 0 : Math.max(1, Math.ceil(words / 225));
    return { words, chars, charsNoSpace, sentences, paragraphs, readMin };
  }, [text]);

  const applyTransform = (tr) => {
    setHistory((prev) => [...prev.slice(-15), text]);
    setText(tr.fn(text));
  };

  const undo = () => {
    if (history.length === 0) return;
    const prevVal = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setText(prevVal);
  };

  return (
    <div>
      <div className="stats-strip tabular">
        <div className="stat-tile">
          <div className="stat-label">Words</div>
          <div className="stat-value">{stats.words}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Characters</div>
          <div className="stat-value">{stats.chars}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">No spaces</div>
          <div className="stat-value">{stats.charsNoSpace}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Sentences</div>
          <div className="stat-value">{stats.sentences}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Paragraphs</div>
          <div className="stat-value">{stats.paragraphs}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Read time</div>
          <div className="stat-value">{stats.readMin}m</div>
        </div>
      </div>

      <textarea
        id="text-tools-editor"
        className="textarea"
        style={{ minHeight: 220 }}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your text here…"
      />

      <div className="chip-grid" role="group" aria-label="Text transformations">
        {TRANSFORMS.map((tr) => (
          <button
            key={tr.id}
            type="button"
            className="chip-btn"
            onClick={() => applyTransform(tr)}
          >
            {tr.label}
          </button>
        ))}
      </div>

      <div className="toolbar-row" style={{ marginTop: 18, marginBottom: 0 }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={history.length === 0}
          onClick={undo}
        >
          <RotateCcw size={14} /> Undo
        </button>
        <div className="btn-group">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!text}
            onClick={async () => {
              await copyToClipboard(text);
              onNotify('Copied text to clipboard.');
            }}
          >
            <Copy size={14} /> Copy text
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={!text}
            onClick={() => {
              setHistory((prev) => [...prev.slice(-15), text]);
              setText('');
            }}
          >
            <Trash2 size={14} /> Clear
          </button>
        </div>
      </div>
    </div>
  );
}
