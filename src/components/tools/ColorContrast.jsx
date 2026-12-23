import { useMemo, useState } from 'react';
import { ArrowLeftRight, Copy } from 'lucide-react';
import { copyToClipboard } from '../../utils/format';

function normalizeHex(val) {
  const clean = val.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    return `#${clean
      .split('')
      .map((c) => c + c)
      .join('')
      .toLowerCase()}`;
  }
  if (/^[0-9a-f]{6}$/i.test(clean)) return `#${clean.toLowerCase()}`;
  return null;
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
        break;
      case gn:
        h = ((bn - rn) / d + 2) / 6;
        break;
      default:
        h = ((rn - gn) / d + 4) / 6;
        break;
    }
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function relativeLuminance({ r, g, b }) {
  const channel = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function getContrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hexToRgb(hex1));
  const l2 = relativeLuminance(hexToRgb(hex2));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export default function ColorContrast({ onNotify }) {
  const [fgRaw, setFgRaw] = useState('#18181b');
  const [bgRaw, setBgRaw] = useState('#eefbf8');

  const fgHex = normalizeHex(fgRaw) || '#18181b';
  const bgHex = normalizeHex(bgRaw) || '#eefbf8';

  const metrics = useMemo(() => {
    const ratio = getContrastRatio(fgHex, bgHex);
    const fgRgb = hexToRgb(fgHex);
    const fgHsl = rgbToHsl(fgRgb);
    const bgRgb = hexToRgb(bgHex);
    const bgHsl = rgbToHsl(bgRgb);
    return {
      ratio,
      ratioStr: ratio.toFixed(2),
      aaNormal: ratio >= 4.5,
      aaaNormal: ratio >= 7.0,
      aaLarge: ratio >= 3.0,
      aaaLarge: ratio >= 4.5,
      fgRgbStr: `rgb(${fgRgb.r}, ${fgRgb.g}, ${fgRgb.b})`,
      fgHslStr: `hsl(${fgHsl.h}, ${fgHsl.s}%, ${fgHsl.l}%)`,
      bgRgbStr: `rgb(${bgRgb.r}, ${bgRgb.g}, ${bgRgb.b})`,
      bgHslStr: `hsl(${bgHsl.h}, ${bgHsl.s}%, ${bgHsl.l}%)`,
    };
  }, [fgHex, bgHex]);

  const copyVal = async (val) => {
    await copyToClipboard(val);
    onNotify(`Copied ${val}`);
  };

  return (
    <div className="two-col-tool">
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="controls-bar" style={{ margin: 0, gridTemplateColumns: '1fr auto 1fr' }}>
          <div className="field">
            <label htmlFor="fg-hex">Text color</label>
            <div className="color-input-row">
              <input
                type="color"
                className="color-swatch-input"
                value={fgHex}
                onChange={(e) => setFgRaw(e.target.value)}
                aria-label="Pick text color"
              />
              <input
                id="fg-hex"
                className="input mono"
                value={fgRaw}
                onChange={(e) => setFgRaw(e.target.value)}
              />
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            style={{ marginBottom: 1 }}
            aria-label="Swap foreground and background colors"
            onClick={() => {
              setFgRaw(bgHex);
              setBgRaw(fgHex);
            }}
          >
            <ArrowLeftRight size={16} />
          </button>

          <div className="field">
            <label htmlFor="bg-hex">Background color</label>
            <div className="color-input-row">
              <input
                type="color"
                className="color-swatch-input"
                value={bgHex}
                onChange={(e) => setBgRaw(e.target.value)}
                aria-label="Pick background color"
              />
              <input
                id="bg-hex"
                className="input mono"
                value={bgRaw}
                onChange={(e) => setBgRaw(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="stats-strip tabular" style={{ marginBottom: 0 }}>
          <div className="stat-tile">
            <div className="stat-label">Contrast ratio</div>
            <div className="stat-value">{metrics.ratioStr}:1</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Verdict</div>
            <div
              className="stat-value"
              style={{
                fontSize: 17,
                marginTop: 6,
                color: metrics.aaaNormal
                  ? 'var(--success)'
                  : metrics.aaNormal
                    ? 'var(--accent)'
                    : 'var(--danger)',
              }}
            >
              {metrics.aaaNormal ? 'Excellent (AAA)' : metrics.aaNormal ? 'Accessible (AA)' : 'Low contrast'}
            </div>
          </div>
        </div>

        <div className="wcag-grid" style={{ marginTop: 0 }}>
          <div className="wcag-item">
            <span>Normal text · AA (4.5:1)</span>
            <span className={metrics.aaNormal ? 'pass-badge' : 'fail-badge'}>
              {metrics.aaNormal ? 'PASS' : 'FAIL'}
            </span>
          </div>
          <div className="wcag-item">
            <span>Normal text · AAA (7.0:1)</span>
            <span className={metrics.aaaNormal ? 'pass-badge' : 'fail-badge'}>
              {metrics.aaaNormal ? 'PASS' : 'FAIL'}
            </span>
          </div>
          <div className="wcag-item">
            <span>Large text · AA (3.0:1)</span>
            <span className={metrics.aaLarge ? 'pass-badge' : 'fail-badge'}>
              {metrics.aaLarge ? 'PASS' : 'FAIL'}
            </span>
          </div>
          <div className="wcag-item">
            <span>Large text · AAA (4.5:1)</span>
            <span className={metrics.aaaLarge ? 'pass-badge' : 'fail-badge'}>
              {metrics.aaaLarge ? 'PASS' : 'FAIL'}
            </span>
          </div>
        </div>

        <div className="file-list" style={{ marginTop: 0 }}>
          {[
            { label: 'Text HEX', value: fgHex },
            { label: 'Text RGB', value: metrics.fgRgbStr },
            { label: 'Text HSL', value: metrics.fgHslStr },
            { label: 'Bg HEX', value: bgHex },
            { label: 'Bg RGB', value: metrics.bgRgbStr },
            { label: 'Bg HSL', value: metrics.bgHslStr },
          ].map((row) => (
            <div key={row.label} className="wcag-item">
              <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm mono"
                style={{ height: 28, padding: '0 8px', fontSize: 12.5 }}
                onClick={() => copyVal(row.value)}
              >
                {row.value} <Copy size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gap: 14 }}>
        <div
          className="contrast-preview"
          style={{ backgroundColor: bgHex, color: fgHex }}
        >
          <h3>Readable UI starts with honest contrast.</h3>
          <p>
            Use this live specimen to test buttons, headings, and body copy before shipping. Good
            contrast helps everyone read comfortably — especially on bright mobile screens.
          </p>
          <div style={{ marginTop: 18 }}>
            <span
              style={{
                display: 'inline-block',
                padding: '9px 16px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                backgroundColor: fgHex,
                color: bgHex,
              }}
            >
              Sample button
            </span>
          </div>
        </div>

        <div className="notice">
          <span>
            Tip: Click <strong>Swap</strong> above to instantly test inverse button or dark-header
            combinations.
          </span>
        </div>
      </div>
    </div>
  );
}
