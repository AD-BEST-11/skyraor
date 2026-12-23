import { useMemo, useState } from 'react';
import { Calculator, TrendingUp, Percent, Copy } from 'lucide-react';
import { CURRENCIES, formatMoney } from '../../config/site';
import { copyToClipboard } from '../../utils/format';

const GST_SLABS = [5, 12, 18, 28];

export default function FinanceCalculators({ currency, onNotify }) {
  const [tab, setTab] = useState('emi'); // emi | sip | gst
  const cur = CURRENCIES[currency] || CURRENCIES.USD;

  // EMI state
  const [loanAmount, setLoanAmount] = useState(currency === 'INR' ? 500000 : 25000);
  const [annualRate, setAnnualRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(5);

  // SIP state
  const [monthlySip, setMonthlySip] = useState(currency === 'INR' ? 5000 : 250);
  const [sipRate, setSipRate] = useState(12);
  const [sipYears, setSipYears] = useState(10);

  // GST state
  const [gstAmount, setGstAmount] = useState(1000);
  const [gstRate, setGstRate] = useState(18);
  const [gstMode, setGstMode] = useState('exclusive'); // exclusive | inclusive

  const emi = useMemo(() => {
    const P = Math.max(0, Number(loanAmount) || 0);
    const r = Math.max(0, Number(annualRate) || 0) / 12 / 100;
    const n = Math.max(1, Math.round((Number(tenureYears) || 1) * 12));
    if (P === 0) return { monthly: 0, total: 0, interest: 0, principalPct: 100 };
    const monthly = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const total = monthly * n;
    const interest = Math.max(0, total - P);
    const principalPct = total > 0 ? Math.round((P / total) * 100) : 100;
    return { monthly, total, interest, principalPct };
  }, [loanAmount, annualRate, tenureYears]);

  const sip = useMemo(() => {
    const P = Math.max(0, Number(monthlySip) || 0);
    const r = Math.max(0, Number(sipRate) || 0) / 12 / 100;
    const n = Math.max(1, Math.round((Number(sipYears) || 1) * 12));
    const invested = P * n;
    const futureValue =
      r === 0 ? invested : P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    const returns = Math.max(0, futureValue - invested);
    const investedPct = futureValue > 0 ? Math.round((invested / futureValue) * 100) : 100;
    return { invested, futureValue, returns, investedPct };
  }, [monthlySip, sipRate, sipYears]);

  const gst = useMemo(() => {
    const base = Math.max(0, Number(gstAmount) || 0);
    const rate = Math.max(0, Number(gstRate) || 0);
    if (gstMode === 'exclusive') {
      const tax = (base * rate) / 100;
      return { net: base, tax, total: base + tax, halfTax: tax / 2 };
    }
    const net = base / (1 + rate / 100);
    const tax = base - net;
    return { net, tax, total: base, halfTax: tax / 2 };
  }, [gstAmount, gstRate, gstMode]);

  const copySummary = async () => {
    let text = '';
    if (tab === 'emi') {
      text = `EMI Estimate (${cur.code}): Monthly ${formatMoney(emi.monthly, currency, 0)} | Principal ${formatMoney(loanAmount, currency, 0)} | Interest ${formatMoney(emi.interest, currency, 0)} | Total ${formatMoney(emi.total, currency, 0)}`;
    } else if (tab === 'sip') {
      text = `SIP Estimate (${cur.code}): Monthly ${formatMoney(monthlySip, currency, 0)} for ${sipYears} yrs @ ${sipRate}% | Invested ${formatMoney(sip.invested, currency, 0)} | Est. Returns ${formatMoney(sip.returns, currency, 0)} | Total Value ${formatMoney(sip.futureValue, currency, 0)}`;
    } else {
      text = `GST / Tax (${gstRate}% ${gstMode}, ${cur.code}): Net ${formatMoney(gst.net, currency, 2)} | Tax ${formatMoney(gst.tax, currency, 2)} | Total ${formatMoney(gst.total, currency, 2)}`;
    }
    await copyToClipboard(text);
    onNotify('Copied calculation summary.');
  };

  return (
    <div>
      <div className="segmented" role="tablist" aria-label="Calculator type">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'emi'}
          className={`seg-btn ${tab === 'emi' ? 'active' : ''}`}
          onClick={() => setTab('emi')}
        >
          <Calculator size={14} /> Loan EMI
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'sip'}
          className={`seg-btn ${tab === 'sip' ? 'active' : ''}`}
          onClick={() => setTab('sip')}
        >
          <TrendingUp size={14} /> SIP / Investing
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'gst'}
          className={`seg-btn ${tab === 'gst' ? 'active' : ''}`}
          onClick={() => setTab('gst')}
        >
          <Percent size={14} /> GST / Tax
        </button>
      </div>

      {tab === 'emi' && (
        <div className="two-col-tool">
          <div style={{ display: 'grid', gap: 16 }}>
            <div className="field">
              <label htmlFor="emi-amount" className="tabular">
                Loan amount ({cur.symbol})
              </label>
              <input
                id="emi-amount"
                type="number"
                min="0"
                className="input mono"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="emi-rate" className="tabular">
                Interest rate: {annualRate}% / year
              </label>
              <input
                id="emi-rate"
                type="range"
                className="range-input"
                min="1"
                max="24"
                step="0.25"
                value={annualRate}
                onChange={(e) => setAnnualRate(Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label htmlFor="emi-tenure" className="tabular">
                Loan tenure: {tenureYears} {tenureYears === 1 ? 'year' : 'years'} ({tenureYears * 12} months)
              </label>
              <input
                id="emi-tenure"
                type="range"
                className="range-input"
                min="1"
                max="30"
                step="1"
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="calc-result-card">
            <div className="stat-label">Estimated monthly EMI</div>
            <div className="calc-hero-num tabular">{formatMoney(emi.monthly, currency, 0)}</div>

            <div className="breakdown-bar" aria-label="Principal vs interest ratio">
              <div
                className="breakdown-primary"
                style={{ width: `${emi.principalPct}%` }}
                title={`Principal ${emi.principalPct}%`}
              />
              <div
                className="breakdown-secondary"
                style={{ width: `${100 - emi.principalPct}%` }}
                title={`Interest ${100 - emi.principalPct}%`}
              />
            </div>

            <div className="calc-rows tabular">
              <div>
                <span className="dot primary" /> Principal
                <strong>{formatMoney(Number(loanAmount) || 0, currency, 0)}</strong>
              </div>
              <div>
                <span className="dot secondary" /> Total interest
                <strong>{formatMoney(emi.interest, currency, 0)}</strong>
              </div>
              <div className="calc-total-row">
                <span>Total payable</span>
                <strong>{formatMoney(emi.total, currency, 0)}</strong>
              </div>
            </div>

            <button type="button" className="btn btn-secondary btn-sm btn-block" onClick={copySummary}>
              <Copy size={14} /> Copy summary
            </button>
          </div>
        </div>
      )}

      {tab === 'sip' && (
        <div className="two-col-tool">
          <div style={{ display: 'grid', gap: 16 }}>
            <div className="field">
              <label htmlFor="sip-monthly" className="tabular">
                Monthly investment ({cur.symbol})
              </label>
              <input
                id="sip-monthly"
                type="number"
                min="0"
                className="input mono"
                value={monthlySip}
                onChange={(e) => setMonthlySip(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="sip-rate" className="tabular">
                Expected annual return: {sipRate}%
              </label>
              <input
                id="sip-rate"
                type="range"
                className="range-input"
                min="1"
                max="24"
                step="0.5"
                value={sipRate}
                onChange={(e) => setSipRate(Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label htmlFor="sip-years" className="tabular">
                Time period: {sipYears} {sipYears === 1 ? 'year' : 'years'}
              </label>
              <input
                id="sip-years"
                type="range"
                className="range-input"
                min="1"
                max="35"
                step="1"
                value={sipYears}
                onChange={(e) => setSipYears(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="calc-result-card">
            <div className="stat-label">Estimated future value</div>
            <div className="calc-hero-num tabular">{formatMoney(sip.futureValue, currency, 0)}</div>

            <div className="breakdown-bar" aria-label="Invested vs returns ratio">
              <div
                className="breakdown-primary"
                style={{ width: `${sip.investedPct}%` }}
                title={`Invested ${sip.investedPct}%`}
              />
              <div
                className="breakdown-secondary"
                style={{ width: `${100 - sip.investedPct}%` }}
                title={`Estimated returns ${100 - sip.investedPct}%`}
              />
            </div>

            <div className="calc-rows tabular">
              <div>
                <span className="dot primary" /> Total invested
                <strong>{formatMoney(sip.invested, currency, 0)}</strong>
              </div>
              <div>
                <span className="dot secondary" /> Est. returns
                <strong>{formatMoney(sip.returns, currency, 0)}</strong>
              </div>
              <div className="calc-total-row">
                <span>Total value</span>
                <strong>{formatMoney(sip.futureValue, currency, 0)}</strong>
              </div>
            </div>

            <button type="button" className="btn btn-secondary btn-sm btn-block" onClick={copySummary}>
              <Copy size={14} /> Copy summary
            </button>
          </div>
        </div>
      )}

      {tab === 'gst' && (
        <div className="two-col-tool">
          <div style={{ display: 'grid', gap: 16 }}>
            <div className="field">
              <label htmlFor="gst-amount">Amount ({cur.symbol})</label>
              <input
                id="gst-amount"
                type="number"
                min="0"
                className="input mono"
                value={gstAmount}
                onChange={(e) => setGstAmount(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="gst-mode">Calculation mode</label>
              <select
                id="gst-mode"
                className="select"
                value={gstMode}
                onChange={(e) => setGstMode(e.target.value)}
              >
                <option value="exclusive">Add GST / Tax (Exclusive)</option>
                <option value="inclusive">Remove GST / Tax (Inclusive)</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="gst-rate">Tax rate (%)</label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  id="gst-rate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  className="input mono"
                  style={{ width: 88, height: 38 }}
                  value={gstRate}
                  onChange={(e) => setGstRate(Number(e.target.value))}
                />
                {GST_SLABS.map((slab) => (
                  <button
                    key={slab}
                    type="button"
                    className={`chip-btn tabular ${Number(gstRate) === slab ? 'active-chip' : ''}`}
                    onClick={() => setGstRate(slab)}
                  >
                    {slab}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="calc-result-card">
            <div className="stat-label">Final amount (incl. tax)</div>
            <div className="calc-hero-num tabular">{formatMoney(gst.total, currency, 2)}</div>

            <div className="calc-rows tabular" style={{ marginTop: 14 }}>
              <div>
                <span>Net base amount</span>
                <strong>{formatMoney(gst.net, currency, 2)}</strong>
              </div>
              <div>
                <span>Total tax ({gstRate}%)</span>
                <strong>{formatMoney(gst.tax, currency, 2)}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>CGST / SGST split ({gstRate / 2}% each)</span>
                <strong>{formatMoney(gst.halfTax, currency, 2)}</strong>
              </div>
              <div className="calc-total-row">
                <span>Grand total</span>
                <strong>{formatMoney(gst.total, currency, 2)}</strong>
              </div>
            </div>

            <button type="button" className="btn btn-secondary btn-sm btn-block" onClick={copySummary}>
              <Copy size={14} /> Copy summary
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
