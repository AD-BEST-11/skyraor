import { useState } from 'react';
import { Check, Sparkles, X, ExternalLink } from 'lucide-react';
import { CURRENCIES, SITE_CONFIG, formatMoney } from '../config/site';

export default function ProModal({
  isOpen,
  isPro,
  currency,
  onCurrencyChange,
  onClose,
  onTogglePro,
  onNotify,
}) {
  const [billing, setBilling] = useState('yearly');
  if (!isOpen) return null;

  const { proPricing, limits } = SITE_CONFIG.monetization;
  const activeCurrency = CURRENCIES[currency] || CURRENCIES.USD;
  const activePrice =
    billing === 'yearly' ? activeCurrency.yearlyPrice : activeCurrency.monthlyPrice;
  const activePeriod = billing === 'yearly' ? '/year' : '/month';
  const checkoutUrl =
    billing === 'yearly'
      ? activeCurrency.yearlyCheckoutUrl
      : activeCurrency.monthlyCheckoutUrl;

  const handleCheckout = () => {
    if (checkoutUrl) {
      window.open(checkoutUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    onTogglePro(true);
    onNotify('Pro preview activated — ads are now hidden and batch limit is 50.');
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="pro-modal-title">
      <div className="modal-card">
        <div className="modal-head">
          <div>
            <h2 id="pro-modal-title">Upgrade to {SITE_CONFIG.brandName} Pro</h2>
            <p>Keep every core tool free forever, or go Pro for a faster ad-free workspace.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            marginBottom: 12,
          }}
        >
          <div className="segmented" role="tablist" aria-label="Billing cycle" style={{ marginBottom: 0 }}>
            <button
              type="button"
              role="tab"
              aria-selected={billing === 'monthly'}
              className={`seg-btn ${billing === 'monthly' ? 'active' : ''}`}
              onClick={() => setBilling('monthly')}
            >
              Monthly
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={billing === 'yearly'}
              className={`seg-btn ${billing === 'yearly' ? 'active' : ''}`}
              onClick={() => setBilling('yearly')}
            >
              Yearly ({proPricing.yearlySavingsLabel})
            </button>
          </div>

          <select
            aria-label="Select currency"
            className="select"
            style={{ width: 'auto', height: 36, padding: '0 10px', fontWeight: 600 }}
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value)}
          >
            {Object.values(CURRENCIES).map((cur) => (
              <option key={cur.code} value={cur.code}>
                {cur.label}
              </option>
            ))}
          </select>
        </div>

        <div className="pricing-grid">
          <div className="price-card">
            <div>
              <strong>Free</strong>
              <div className="price-amount tabular" style={{ marginTop: 8 }}>
                {formatMoney(0, currency)} <span>forever</span>
              </div>
            </div>
            <ul className="feature-list" style={{ margin: 0 }}>
              <li>
                <Check size={16} />
                All 12 browser-based tools unlocked
              </li>
              <li>
                <Check size={16} />
                No watermarks on PDFs, invoices, or QR codes
              </li>
              <li>
                <Check size={16} />
                Up to {limits.freeBatchImages} images per batch
              </li>
              <li>
                <Check size={16} />
                Supported by light, non-intrusive ads
              </li>
            </ul>
            <button
              type="button"
              className="btn btn-secondary btn-block"
              style={{ marginTop: 'auto' }}
              onClick={() => {
                if (isPro) {
                  onTogglePro(false);
                  onNotify('Switched back to Free view (ad slots visible).');
                }
                onClose();
              }}
            >
              {isPro ? 'Switch to Free view' : 'Continue free'}
            </button>
          </div>

          <div className="price-card featured">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Pro</strong>
              <span className="popular-tag">Best value</span>
            </div>
            <div className="price-amount tabular">
              {formatMoney(activePrice, currency)} <span>{activePeriod}</span>
            </div>
            <ul className="feature-list" style={{ margin: 0 }}>
              <li>
                <Check size={16} />
                100% ad-free workspace across all tools
              </li>
              <li>
                <Check size={16} />
                Batch up to {limits.proBatchImages} images at once + ZIP
              </li>
              <li>
                <Check size={16} />
                Support ongoing development of new tools
              </li>
              <li>
                <Check size={16} />
                Early access to upcoming PDF &amp; business tools
              </li>
            </ul>
            <button
              type="button"
              className="btn btn-primary btn-block"
              style={{ marginTop: 'auto' }}
              onClick={handleCheckout}
            >
              {checkoutUrl ? (
                <>
                  Upgrade now <ExternalLink size={15} />
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  {isPro ? 'Pro preview is active' : 'Preview Pro mode (free demo)'}
                </>
              )}
            </button>
          </div>
        </div>

        <div className="notice">
          <Sparkles size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            {checkoutUrl ? (
              <span>
                Secure checkout in <strong>{activeCurrency.code}</strong>. Cancel anytime.
              </span>
            ) : (
              <span>
                <strong>Early access:</strong> Online payments for {activeCurrency.code} are opening
                soon. Try the free Pro preview above, or email{' '}
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}?subject=${SITE_CONFIG.brandName}%20Pro`}
                  style={{ color: 'var(--accent)', fontWeight: 600 }}
                >
                  {SITE_CONFIG.contactEmail}
                </a>{' '}
                for questions.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
