import { useMemo, useState } from 'react';
import { CalendarDays, Clock, CalendarPlus } from 'lucide-react';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function parseLocalDate(str) {
  if (!str) return null;
  const [y, m, d] = str.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function formatLocalDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function diffYMD(start, end) {
  let s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  let e = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  let reversed = false;
  if (s > e) {
    [s, e] = [e, s];
    reversed = true;
  }

  let years = e.getFullYear() - s.getFullYear();
  let months = e.getMonth() - s.getMonth();
  let days = e.getDate() - s.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(e.getFullYear(), e.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.round((e - s) / (1000 * 60 * 60 * 24));
  const totalWeeks = Math.floor(totalDays / 7);
  const remDays = totalDays % 7;

  // Count weekdays vs weekend days (inclusive of start, exclusive of end if totalDays > 0)
  let weekdays = 0;
  let weekends = 0;
  const cursor = new Date(s);
  for (let i = 0; i < totalDays; i += 1) {
    const dow = cursor.getDay();
    if (dow === 0 || dow === 6) weekends += 1;
    else weekdays += 1;
    cursor.setDate(cursor.getDate() + 1);
  }

  return { years, months, days, totalDays, totalWeeks, remDays, weekdays, weekends, reversed };
}

export default function AgeDateCalculator() {
  const todayStr = useMemo(() => formatLocalDate(new Date()), []);
  const [tab, setTab] = useState('age');

  // Age state
  const [dob, setDob] = useState('2000-05-15');
  const [asOf, setAsOf] = useState(todayStr);

  // Date diff state
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return formatLocalDate(d);
  });

  // Add/Subtract state
  const [baseDate, setBaseDate] = useState(todayStr);
  const [operation, setOperation] = useState('add');
  const [offsetAmount, setOffsetAmount] = useState(30);
  const [offsetUnit, setOffsetUnit] = useState('days');

  const ageResult = useMemo(() => {
    const d1 = parseLocalDate(dob);
    const d2 = parseLocalDate(asOf);
    if (!d1 || !d2) return null;
    const diff = diffYMD(d1, d2);
    const bornDay = WEEKDAYS[d1.getDay()];

    // Next birthday countdown relative to asOf
    let nextBday = new Date(d2.getFullYear(), d1.getMonth(), d1.getDate());
    if (nextBday <= d2) {
      nextBday = new Date(d2.getFullYear() + 1, d1.getMonth(), d1.getDate());
    }
    const daysUntil = Math.round((nextBday - d2) / (1000 * 60 * 60 * 24));
    return { ...diff, bornDay, daysUntil, nextBdayDay: WEEKDAYS[nextBday.getDay()] };
  }, [dob, asOf]);

  const dateDiffResult = useMemo(() => {
    const d1 = parseLocalDate(startDate);
    const d2 = parseLocalDate(endDate);
    if (!d1 || !d2) return null;
    return diffYMD(d1, d2);
  }, [startDate, endDate]);

  const shiftedResult = useMemo(() => {
    const d = parseLocalDate(baseDate);
    if (!d) return null;
    const n = Math.max(0, Number(offsetAmount) || 0) * (operation === 'sub' ? -1 : 1);
    const res = new Date(d);
    if (offsetUnit === 'days') res.setDate(res.getDate() + n);
    else if (offsetUnit === 'weeks') res.setDate(res.getDate() + n * 7);
    else if (offsetUnit === 'months') res.setMonth(res.getMonth() + n);
    else res.setFullYear(res.getFullYear() + n);

    return {
      iso: formatLocalDate(res),
      readable: res.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    };
  }, [baseDate, operation, offsetAmount, offsetUnit]);

  return (
    <div>
      <div className="segmented" role="tablist" aria-label="Date calculator mode">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'age'}
          className={`seg-btn ${tab === 'age' ? 'active' : ''}`}
          onClick={() => setTab('age')}
        >
          <CalendarDays size={14} /> Age Calculator
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'diff'}
          className={`seg-btn ${tab === 'diff' ? 'active' : ''}`}
          onClick={() => setTab('diff')}
        >
          <Clock size={14} /> Date Difference
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'shift'}
          className={`seg-btn ${tab === 'shift' ? 'active' : ''}`}
          onClick={() => setTab('shift')}
        >
          <CalendarPlus size={14} /> Add / Subtract Days
        </button>
      </div>

      {tab === 'age' && (
        <div className="two-col-tool">
          <div style={{ display: 'grid', gap: 14 }}>
            <div className="field">
              <label htmlFor="age-dob">Date of birth</label>
              <input
                id="age-dob"
                type="date"
                className="input"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="age-asof">Calculate age as of</label>
              <input
                id="age-asof"
                type="date"
                className="input"
                value={asOf}
                onChange={(e) => setAsOf(e.target.value)}
              />
            </div>
          </div>

          {ageResult && (
            <div className="calc-result-card">
              <div className="stat-label">Exact age</div>
              <div className="calc-hero-num tabular">
                {ageResult.years} yrs {ageResult.months} mo {ageResult.days} d
              </div>
              <div className="calc-rows tabular" style={{ marginTop: 8 }}>
                <div>
                  <span>Total days lived</span>
                  <strong>{ageResult.totalDays.toLocaleString('en-US')} days</strong>
                </div>
                <div>
                  <span>Total weeks</span>
                  <strong>
                    {ageResult.totalWeeks.toLocaleString('en-US')} wks ({ageResult.remDays} d)
                  </strong>
                </div>
                <div>
                  <span>Day of birth</span>
                  <strong>{ageResult.bornDay}</strong>
                </div>
                <div className="calc-total-row">
                  <span>Next birthday</span>
                  <strong>
                    In {ageResult.daysUntil} days ({ageResult.nextBdayDay})
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'diff' && (
        <div className="two-col-tool">
          <div style={{ display: 'grid', gap: 14 }}>
            <div className="field">
              <label htmlFor="diff-start">Start date</label>
              <input
                id="diff-start"
                type="date"
                className="input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="diff-end">End date</label>
              <input
                id="diff-end"
                type="date"
                className="input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {dateDiffResult && (
            <div className="calc-result-card">
              <div className="stat-label">Total duration</div>
              <div className="calc-hero-num tabular">
                {dateDiffResult.totalDays.toLocaleString('en-US')} days
              </div>
              <div className="calc-rows tabular" style={{ marginTop: 8 }}>
                <div>
                  <span>Breakdown</span>
                  <strong>
                    {dateDiffResult.years}y {dateDiffResult.months}m {dateDiffResult.days}d
                  </strong>
                </div>
                <div>
                  <span>Working days (Mon–Fri)</span>
                  <strong>{dateDiffResult.weekdays.toLocaleString('en-US')} days</strong>
                </div>
                <div>
                  <span>Weekend days (Sat–Sun)</span>
                  <strong>{dateDiffResult.weekends.toLocaleString('en-US')} days</strong>
                </div>
                <div className="calc-total-row">
                  <span>Weeks</span>
                  <strong>
                    {dateDiffResult.totalWeeks} wks + {dateDiffResult.remDays} d
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'shift' && (
        <div className="two-col-tool">
          <div style={{ display: 'grid', gap: 14 }}>
            <div className="field">
              <label htmlFor="shift-base">Starting date</label>
              <input
                id="shift-base"
                type="date"
                className="input"
                value={baseDate}
                onChange={(e) => setBaseDate(e.target.value)}
              />
            </div>
            <div className="controls-bar" style={{ margin: 0, gridTemplateColumns: '1fr 1fr 1fr' }}>
              <div className="field">
                <label htmlFor="shift-op">Action</label>
                <select
                  id="shift-op"
                  className="select"
                  value={operation}
                  onChange={(e) => setOperation(e.target.value)}
                >
                  <option value="add">Add (+)</option>
                  <option value="sub">Subtract (−)</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="shift-num">Amount</label>
                <input
                  id="shift-num"
                  type="number"
                  min="0"
                  className="input mono"
                  value={offsetAmount}
                  onChange={(e) => setOffsetAmount(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="shift-unit">Unit</label>
                <select
                  id="shift-unit"
                  className="select"
                  value={offsetUnit}
                  onChange={(e) => setOffsetUnit(e.target.value)}
                >
                  <option value="days">Days</option>
                  <option value="weeks">Weeks</option>
                  <option value="months">Months</option>
                  <option value="years">Years</option>
                </select>
              </div>
            </div>
          </div>

          {shiftedResult && (
            <div className="calc-result-card">
              <div className="stat-label">Resulting date</div>
              <div className="calc-hero-num" style={{ fontSize: 'clamp(22px, 3vw, 28px)' }}>
                {shiftedResult.readable}
              </div>
              <div className="mono" style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
                ISO: {shiftedResult.iso}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
