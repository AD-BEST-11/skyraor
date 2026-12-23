import { useMemo, useState } from 'react';
import { Copy, RefreshCw, ShieldCheck, Fingerprint } from 'lucide-react';
import { copyToClipboard } from '../../utils/format';

const CHARSETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}?',
};

function generateSecurePassword(length, opts) {
  let pool = '';
  if (opts.upper) pool += CHARSETS.upper;
  if (opts.lower) pool += CHARSETS.lower;
  if (opts.numbers) pool += CHARSETS.numbers;
  if (opts.symbols) pool += CHARSETS.symbols;

  if (opts.avoidAmbiguous) {
    pool = pool.replace(/[O0Il1]/g, '');
  }
  if (!pool) pool = CHARSETS.lower + CHARSETS.numbers;

  const arr = new Uint32Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, (num) => pool[num % pool.length]).join('');
}

function estimateEntropy(length, opts) {
  let poolSize = 0;
  if (opts.upper) poolSize += 26;
  if (opts.lower) poolSize += 26;
  if (opts.numbers) poolSize += 10;
  if (opts.symbols) poolSize += CHARSETS.symbols.length;
  if (opts.avoidAmbiguous) poolSize = Math.max(2, poolSize - 5);
  return Math.round(length * Math.log2(Math.max(2, poolSize)));
}

function createUuidV4() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export default function PasswordUuid({ onNotify }) {
  const [tab, setTab] = useState('password');

  // Password state
  const [length, setLength] = useState(18);
  const [opts, setOpts] = useState({
    upper: true,
    lower: true,
    numbers: true,
    symbols: true,
    avoidAmbiguous: false,
  });
  const [batchCount, setBatchCount] = useState(1);
  const [passwords, setPasswords] = useState(() => [
    generateSecurePassword(18, {
      upper: true,
      lower: true,
      numbers: true,
      symbols: true,
      avoidAmbiguous: false,
    }),
  ]);

  // UUID state
  const [uuidCount, setUuidCount] = useState(5);
  const [uuidUpper, setUuidUpper] = useState(false);
  const [uuids, setUuids] = useState(() => Array.from({ length: 5 }, createUuidV4));

  const regeneratePasswords = (nextLen = length, nextOpts = opts, nextCount = batchCount) => {
    setPasswords(Array.from({ length: nextCount }, () => generateSecurePassword(nextLen, nextOpts)));
  };

  const regenerateUuids = (count = uuidCount) => {
    setUuids(Array.from({ length: count }, createUuidV4));
  };

  const entropy = useMemo(() => estimateEntropy(length, opts), [length, opts]);
  const strength =
    entropy >= 90
      ? { label: 'Very strong', pct: 100, color: '#15803d' }
      : entropy >= 65
        ? { label: 'Strong', pct: 76, color: '#0f766e' }
        : entropy >= 45
          ? { label: 'Fair', pct: 48, color: '#b45309' }
          : { label: 'Weak', pct: 25, color: '#b91c1c' };

  const toggleOpt = (key) => {
    const next = { ...opts, [key]: !opts[key] };
    if (!next.upper && !next.lower && !next.numbers && !next.symbols) return;
    setOpts(next);
    regeneratePasswords(length, next, batchCount);
  };

  const formattedUuids = uuids.map((u) => (uuidUpper ? u.toUpperCase() : u));

  return (
    <div>
      <div className="segmented" role="tablist" aria-label="Security generator mode">
        <button
          type="button"
          className={`seg-btn ${tab === 'password' ? 'active' : ''}`}
          onClick={() => setTab('password')}
        >
          <ShieldCheck size={15} /> Passwords
        </button>
        <button
          type="button"
          className={`seg-btn ${tab === 'uuid' ? 'active' : ''}`}
          onClick={() => setTab('uuid')}
        >
          <Fingerprint size={15} /> UUID v4
        </button>
      </div>

      {tab === 'password' && (
        <div>
          <div style={{ display: 'grid', gap: 10 }}>
            {passwords.map((pw, idx) => (
              <div key={`${pw}-${idx}`} className="output-box">
                <span className="output-code">{pw}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={async () => {
                    await copyToClipboard(pw);
                    onNotify('Password copied.');
                  }}
                >
                  <Copy size={14} /> Copy
                </button>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span>
                Strength: <strong style={{ color: strength.color }}>{strength.label}</strong>
              </span>
              <span className="mono" style={{ color: 'var(--text-muted)' }}>
                ~{entropy} bits entropy
              </span>
            </div>
            <div className="strength-bar">
              <div
                className="strength-fill"
                style={{ width: `${strength.pct}%`, backgroundColor: strength.color }}
              />
            </div>
          </div>

          <div className="controls-bar">
            <div className="field">
              <label htmlFor="pw-len" className="tabular">
                Length: {length} characters
              </label>
              <input
                id="pw-len"
                type="range"
                className="range-input"
                min="8"
                max="48"
                value={length}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setLength(n);
                  regeneratePasswords(n, opts, batchCount);
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="pw-batch">Quantity</label>
              <select
                id="pw-batch"
                className="select"
                value={batchCount}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setBatchCount(n);
                  regeneratePasswords(length, opts, n);
                }}
              >
                <option value={1}>1 password</option>
                <option value={5}>5 passwords</option>
                <option value={10}>10 passwords</option>
              </select>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => regeneratePasswords()}
            >
              <RefreshCw size={15} /> Regenerate
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 8 }}>
            <label className="checkbox-row">
              <input type="checkbox" checked={opts.upper} onChange={() => toggleOpt('upper')} />
              Uppercase (A–Z)
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={opts.lower} onChange={() => toggleOpt('lower')} />
              Lowercase (a–z)
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={opts.numbers} onChange={() => toggleOpt('numbers')} />
              Numbers (0–9)
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={opts.symbols} onChange={() => toggleOpt('symbols')} />
              Symbols (!@#$)
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={opts.avoidAmbiguous}
                onChange={() => toggleOpt('avoidAmbiguous')}
              />
              Avoid ambiguous (O, 0, l, 1)
            </label>
          </div>

          {passwords.length > 1 && (
            <div style={{ marginTop: 18 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={async () => {
                  await copyToClipboard(passwords.join('\n'));
                  onNotify(`Copied ${passwords.length} passwords.`);
                }}
              >
                <Copy size={14} /> Copy all
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'uuid' && (
        <div>
          <div className="controls-bar" style={{ marginTop: 0 }}>
            <div className="field">
              <label htmlFor="uuid-count">How many UUIDs</label>
              <select
                id="uuid-count"
                className="select"
                value={uuidCount}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setUuidCount(n);
                  regenerateUuids(n);
                }}
              >
                <option value={1}>1 UUID</option>
                <option value={5}>5 UUIDs</option>
                <option value={10}>10 UUIDs</option>
                <option value={25}>25 UUIDs</option>
              </select>
            </div>

            <label className="checkbox-row" style={{ paddingBottom: 8 }}>
              <input
                type="checkbox"
                checked={uuidUpper}
                onChange={(e) => setUuidUpper(e.target.checked)}
              />
              Uppercase output
            </label>

            <div className="btn-group">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => regenerateUuids(uuidCount)}
              >
                <RefreshCw size={15} /> Generate
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={async () => {
                  await copyToClipboard(formattedUuids.join('\n'));
                  onNotify(`Copied ${formattedUuids.length} UUIDs.`);
                }}
              >
                <Copy size={14} /> Copy all
              </button>
            </div>
          </div>

          <textarea
            className="textarea mono"
            readOnly
            style={{ minHeight: 200, fontSize: 13.5 }}
            value={formattedUuids.join('\n')}
            aria-label="Generated UUID v4 list"
          />
        </div>
      )}
    </div>
  );
}
