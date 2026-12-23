import { useMemo, useState } from 'react';
import { ArrowLeftRight, Copy } from 'lucide-react';
import { copyToClipboard } from '../../utils/format';

const UNIT_GROUPS = {
  length: {
    label: 'Length',
    units: {
      mm: { label: 'Millimeter (mm)', factor: 0.001 },
      cm: { label: 'Centimeter (cm)', factor: 0.01 },
      m: { label: 'Meter (m)', factor: 1 },
      km: { label: 'Kilometer (km)', factor: 1000 },
      in: { label: 'Inch (in)', factor: 0.0254 },
      ft: { label: 'Foot (ft)', factor: 0.3048 },
      yd: { label: 'Yard (yd)', factor: 0.9144 },
      mi: { label: 'Mile (mi)', factor: 1609.344 },
    },
    defaults: ['km', 'mi'],
  },
  weight: {
    label: 'Weight',
    units: {
      mg: { label: 'Milligram (mg)', factor: 0.000001 },
      g: { label: 'Gram (g)', factor: 0.001 },
      kg: { label: 'Kilogram (kg)', factor: 1 },
      t: { label: 'Metric tonne (t)', factor: 1000 },
      oz: { label: 'Ounce (oz)', factor: 0.0283495231 },
      lb: { label: 'Pound (lb)', factor: 0.45359237 },
    },
    defaults: ['kg', 'lb'],
  },
  area: {
    label: 'Area / Land',
    units: {
      sqft: { label: 'Square foot (sq ft)', factor: 0.09290304 },
      sqm: { label: 'Square meter (sq m)', factor: 1 },
      sqyd: { label: 'Square yard / Gaj', factor: 0.83612736 },
      acre: { label: 'Acre', factor: 4046.8564224 },
      ha: { label: 'Hectare (ha)', factor: 10000 },
      bigha: { label: 'Bigha (standard)', factor: 2529.285 },
    },
    defaults: ['acre', 'sqft'],
  },
  data: {
    label: 'Data Size',
    units: {
      B: { label: 'Bytes (B)', factor: 1 },
      KB: { label: 'Kilobytes (KB)', factor: 1024 },
      MB: { label: 'Megabytes (MB)', factor: 1048576 },
      GB: { label: 'Gigabytes (GB)', factor: 1073741824 },
      TB: { label: 'Terabytes (TB)', factor: 1099511627776 },
    },
    defaults: ['MB', 'KB'],
  },
  speed: {
    label: 'Speed',
    units: {
      kmh: { label: 'km/h', factor: 1 / 3.6 },
      mph: { label: 'mph', factor: 0.44704 },
      ms: { label: 'm/s', factor: 1 },
      knot: { label: 'Knot', factor: 0.514444 },
    },
    defaults: ['kmh', 'mph'],
  },
  temp: {
    label: 'Temperature',
    units: {
      c: { label: 'Celsius (°C)' },
      f: { label: 'Fahrenheit (°F)' },
      k: { label: 'Kelvin (K)' },
    },
    defaults: ['c', 'f'],
  },
};

function convertTemp(value, from, to) {
  let c = value;
  if (from === 'f') c = ((value - 32) * 5) / 9;
  else if (from === 'k') c = value - 273.15;

  if (to === 'c') return c;
  if (to === 'f') return (c * 9) / 5 + 32;
  return c + 273.15;
}

function formatNum(num) {
  if (!Number.isFinite(num)) return '0';
  if (Math.abs(num) === 0) return '0';
  if (Math.abs(num) >= 1000000 || (Math.abs(num) > 0 && Math.abs(num) < 0.0001)) {
    return num.toExponential(4);
  }
  return Number(num.toFixed(6)).toString();
}

export default function UnitConverter({ onNotify }) {
  const [groupKey, setGroupKey] = useState('length');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');
  const [value, setValue] = useState('10');

  const group = UNIT_GROUPS[groupKey];
  const numericVal = parseFloat(value);

  const convert = (val, from, to) => {
    if (!Number.isFinite(val)) return 0;
    if (groupKey === 'temp') return convertTemp(val, from, to);
    const inBase = val * group.units[from].factor;
    return inBase / group.units[to].factor;
  };

  const result = useMemo(() => convert(numericVal, fromUnit, toUnit), [numericVal, fromUnit, toUnit, groupKey]);

  const switchGroup = (nextKey) => {
    setGroupKey(nextKey);
    const [dFrom, dTo] = UNIT_GROUPS[nextKey].defaults;
    setFromUnit(dFrom);
    setToUnit(dTo);
  };

  return (
    <div>
      <div className="segmented" role="tablist" aria-label="Unit category">
        {Object.entries(UNIT_GROUPS).map(([key, g]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={groupKey === key}
            className={`seg-btn ${groupKey === key ? 'active' : ''}`}
            onClick={() => switchGroup(key)}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className="controls-bar" style={{ marginTop: 0, gridTemplateColumns: '1fr 1fr auto 1fr' }}>
        <div className="field">
          <label htmlFor="unit-val">Value</label>
          <input
            id="unit-val"
            type="number"
            className="input mono"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="unit-from">From</label>
          <select
            id="unit-from"
            className="select"
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
          >
            {Object.entries(group.units).map(([k, u]) => (
              <option key={k} value={k}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="icon-btn"
          style={{ marginBottom: 1 }}
          aria-label="Swap units"
          onClick={() => {
            setFromUnit(toUnit);
            setToUnit(fromUnit);
          }}
        >
          <ArrowLeftRight size={16} />
        </button>

        <div className="field">
          <label htmlFor="unit-to">To</label>
          <select
            id="unit-to"
            className="select"
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
          >
            {Object.entries(group.units).map(([k, u]) => (
              <option key={k} value={k}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="calc-result-card" style={{ marginBottom: 18 }}>
        <div className="stat-label">Converted result</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div className="calc-hero-num tabular">
            {formatNum(result)} <span style={{ fontSize: 18, fontWeight: 500, color: 'var(--text-secondary)' }}>{toUnit}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={async () => {
              await copyToClipboard(formatNum(result));
              onNotify(`Copied ${formatNum(result)}`);
            }}
          >
            <Copy size={14} /> Copy value
          </button>
        </div>
      </div>

      <div className="field-label" style={{ marginBottom: 8 }}>
        All {group.label.toLowerCase()} equivalents for {value || 0} {fromUnit}
      </div>
      <div className="wcag-grid" style={{ marginTop: 0 }}>
        {Object.entries(group.units).map(([k, u]) => (
          <div key={k} className="wcag-item tabular">
            <span style={{ color: 'var(--text-secondary)' }}>{u.label}</span>
            <strong className="mono">{formatNum(convert(numericVal, fromUnit, k))}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
