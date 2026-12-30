import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image as ImageIcon,
  FileText,
  QrCode,
  Braces,
  Type,
  KeyRound,
  Contrast,
  Calculator,
  Receipt,
  FileUser,
  CalendarClock,
  Ruler,
  Search,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Zap,
  Globe,
  Moon,
  Sun,
  Sparkles,
  Check,
  ChevronDown,
  Lock,
} from 'lucide-react';
import { CURRENCIES, DEFAULT_CURRENCY, SITE_CONFIG } from './config/site';
import { CATEGORIES, TOOLS, getToolById } from './data/tools';
import AdSlot from './components/AdSlot';
import ProModal from './components/ProModal';
import InfoModal from './components/InfoModal';
import ImageCompressor from './components/tools/ImageCompressor';
import PdfTools from './components/tools/PdfTools';
import QrGenerator from './components/tools/QrGenerator';
import JsonFormatter from './components/tools/JsonFormatter';
import TextTools from './components/tools/TextTools';
import PasswordUuid from './components/tools/PasswordUuid';
import ColorContrast from './components/tools/ColorContrast';
import FinanceCalculators from './components/tools/FinanceCalculators';
import InvoiceGenerator from './components/tools/InvoiceGenerator';
import ResumeBuilder from './components/tools/ResumeBuilder';
import AgeDateCalculator from './components/tools/AgeDateCalculator';
import UnitConverter from './components/tools/UnitConverter';

const TOOL_ICONS = {
  'image-compressor': ImageIcon,
  'pdf-tools': FileText,
  'qr-generator': QrCode,
  'json-formatter': Braces,
  'text-tools': Type,
  'password-uuid': KeyRound,
  'color-contrast': Contrast,
  'finance-calculators': Calculator,
  'invoice-generator': Receipt,
  'resume-builder': FileUser,
  'age-date-calculator': CalendarClock,
  'unit-converter': Ruler,
};

const DEFAULT_TITLE = `${SITE_CONFIG.brandName} — Free, Private Browser Tools for Images, PDFs, Invoices & More`;
const DEFAULT_DESC =
  'Compress images (including exact 20KB/50KB targets), merge PDFs, create watermark-free PDF invoices, calculate EMI/SIP/GST, generate QR codes, and format JSON — 100% private in your browser.';

function readHashToolId() {
  const hash = window.location.hash.replace(/^#/, '').trim();
  return getToolById(hash) ? hash : null;
}

export default function App() {
  const [activeToolId, setActiveToolId] = useState(readHashToolId);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('skyraor-theme') || 'light';
    } catch {
      return 'light';
    }
  });
  // Always defaults to USD ($) on first visit
  const [currency, setCurrency] = useState(() => {
    try {
      const saved = localStorage.getItem('skyraor-currency');
      return saved && CURRENCIES[saved] ? saved : DEFAULT_CURRENCY;
    } catch {
      return DEFAULT_CURRENCY;
    }
  });
  const [isPro, setIsPro] = useState(() => {
    try {
      return localStorage.getItem('skyraor-pro-preview') === 'true';
    } catch {
      return false;
    }
  });
  const [proOpen, setProOpen] = useState(false);
  const [infoPage, setInfoPage] = useState(null);
  const [toast, setToast] = useState('');

  const activeTool = useMemo(() => (activeToolId ? getToolById(activeToolId) : null), [activeToolId]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('skyraor-theme', theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  const handleCurrencyChange = useCallback((nextCode) => {
    if (!CURRENCIES[nextCode]) return;
    setCurrency(nextCode);
    try {
      localStorage.setItem('skyraor-currency', nextCode);
    } catch {
      // ignore storage failure
    }
    setToast(`Currency switched to ${CURRENCIES[nextCode].label}.`);
  }, []);

  const togglePro = useCallback((nextVal) => {
    setIsPro(nextVal);
    try {
      localStorage.setItem('skyraor-pro-preview', String(nextVal));
    } catch {
      // ignore storage failure
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => setActiveToolId(readHashToolId());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = activeTool ? activeTool.metaTitle : DEFAULT_TITLE;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', activeTool ? activeTool.metaDescription : DEFAULT_DESC);
    }
  }, [activeTool]);

  const notify = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const openTool = (id) => {
    if (!id) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setActiveToolId(null);
    } else {
      window.location.hash = id;
      setActiveToolId(id);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const catMatch = category === 'all' || tool.category === category;
      const qMatch =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.tagline.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [category, query]);

  const renderToolBody = () => {
    switch (activeToolId) {
      case 'image-compressor':
        return (
          <ImageCompressor
            isPro={isPro}
            onUpgradeClick={() => setProOpen(true)}
            onNotify={notify}
          />
        );
      case 'pdf-tools':
        return <PdfTools onNotify={notify} />;
      case 'finance-calculators':
        return <FinanceCalculators currency={currency} onNotify={notify} />;
      case 'invoice-generator':
        return <InvoiceGenerator currency={currency} onNotify={notify} />;
      case 'resume-builder':
        return <ResumeBuilder onNotify={notify} />;
      case 'age-date-calculator':
        return <AgeDateCalculator onNotify={notify} />;
      case 'unit-converter':
        return <UnitConverter onNotify={notify} />;
      case 'qr-generator':
        return <QrGenerator onNotify={notify} />;
      case 'json-formatter':
        return <JsonFormatter onNotify={notify} />;
      case 'text-tools':
        return <TextTools onNotify={notify} />;
      case 'password-uuid':
        return <PasswordUuid onNotify={notify} />;
      case 'color-contrast':
        return <ColorContrast onNotify={notify} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <button type="button" className="brand-btn" onClick={() => openTool(null)}>
            <span className="brand-mark" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 7h16M4 12h10M4 17h13"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle cx="19" cy="12" r="2.2" fill="#5eead4" />
              </svg>
            </span>
            <span>{SITE_CONFIG.brandName}</span>
          </button>

          <nav className="header-nav" aria-label="Popular tools">
            <button
              type="button"
              className={`nav-link ${!activeToolId ? 'active' : ''}`}
              onClick={() => openTool(null)}
            >
              All tools
            </button>
            {['image-compressor', 'pdf-tools', 'finance-calculators', 'invoice-generator'].map(
              (id) => {
                const t = getToolById(id);
                if (!t) return null;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`nav-link ${activeToolId === t.id ? 'active' : ''}`}
                    onClick={() => openTool(t.id)}
                  >
                    {t.shortName}
                  </button>
                );
              }
            )}
          </nav>

          <div className="header-actions">
            <select
              id="header-currency-select"
              aria-label="Choose currency"
              className="currency-select"
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
            >
              {Object.values(CURRENCIES).map((cur) => (
                <option key={cur.code} value={cur.code}>
                  {cur.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              id="theme-toggle-btn"
              className="icon-btn"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            {SITE_CONFIG.monetization.proEnabled && (
              <button
                type="button"
                id="pro-modal-btn"
                className={`pro-btn ${isPro ? 'is-active' : ''}`}
                onClick={() => setProOpen(true)}
              >
                {isPro ? <Check size={14} /> : <Sparkles size={14} />}
                {isPro ? 'Pro Active' : 'Go Pro'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="site-main">
        <div className="container">
          {!activeTool ? (
            <>
              <section className="hero">
                <h1>Everyday file &amp; web tools that never leave your browser.</h1>
                <p className="hero-sub">
                  Compress images to exact KB sizes, merge PDFs, build PDF invoices, calculate EMI,
                  SIP &amp; GST, create QR codes, and format JSON — free, instant, and 100% private.
                </p>
                <div className="trust-row">
                  <span className="trust-item">
                    <ShieldCheck size={16} /> 100% local privacy
                  </span>
                  <span className="trust-item">
                    <Zap size={16} /> Instant browser speed
                  </span>
                  <span className="trust-item">
                    <Globe size={16} /> Multi-currency (USD default)
                  </span>
                </div>
              </section>

              <section aria-label="Tool catalog">
                <div className="catalog-controls">
                  <div className="category-tabs" role="tablist" aria-label="Filter tools by category">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={category === cat.id}
                        className={`cat-tab ${category === cat.id ? 'active' : ''}`}
                        onClick={() => setCategory(cat.id)}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="search-wrap">
                    <Search size={16} />
                    <input
                      id="tool-search"
                      type="search"
                      className="search-input"
                      placeholder="Search tools (e.g. 50KB, EMI, PDF)…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                </div>

                {filteredTools.length === 0 ? (
                  <div className="workspace-card" style={{ textAlign: 'center', padding: 48 }}>
                    <p style={{ margin: '0 0 12px', color: 'var(--text-secondary)' }}>
                      No tools match “{query}”.
                    </p>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setQuery('');
                        setCategory('all');
                      }}
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  <div className="tools-grid">
                    {filteredTools.map((tool) => {
                      const Icon = TOOL_ICONS[tool.id] || Braces;
                      return (
                        <button
                          key={tool.id}
                          id={`card-${tool.id}`}
                          type="button"
                          className="tool-card"
                          style={{ '--tool-accent': tool.accent }}
                          onClick={() => openTool(tool.id)}
                        >
                          <div className="tool-card-top">
                            <span className="tool-icon">
                              <Icon size={20} />
                            </span>
                            {tool.popular && <span className="popular-tag">Popular</span>}
                          </div>
                          <h2>{tool.name}</h2>
                          <p>{tool.tagline}</p>
                          <span className="tool-card-cta">
                            Open tool <ArrowRight size={15} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              <AdSlot
                slotKey="topBanner"
                isPro={isPro}
                onUpgradeClick={() => setProOpen(true)}
              />

              <section
                className="home-split"
                style={
                  SITE_CONFIG.monetization.proEnabled
                    ? undefined
                    : { gridTemplateColumns: '1fr' }
                }
              >
                <article className="info-panel">
                  <h2>Built to be fast, honest, and easy to bookmark</h2>
                  <p>
                    Most online converters force you to upload personal files, wait in queues, or
                    dodge fake download buttons. {SITE_CONFIG.brandName} runs directly inside your
                    browser so tasks finish instantly and privately.
                  </p>
                  <ul className="feature-list">
                    <li>
                      <Check size={16} />
                      Exact 20KB / 50KB image mode for exams, forms, and portals.
                    </li>
                    <li>
                      <Check size={16} />
                      Watermark-free PDFs, invoices, and print-ready vector QR codes.
                    </li>
                    <li>
                      <Check size={16} />
                      Switch currency between USD ($), INR (₹), EUR (€), and GBP (£) anytime.
                    </li>
                  </ul>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                    onClick={() => openTool('image-compressor')}
                  >
                    Try Image Compressor <ArrowRight size={15} />
                  </button>
                </article>

                {SITE_CONFIG.monetization.proEnabled && (
                  <article className="info-panel pro-highlight-panel">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <h2 style={{ margin: 0 }}>{SITE_CONFIG.brandName} Pro</h2>
                      <span className="popular-tag">Optional</span>
                    </div>
                    <p>
                      Prefer a distraction-free workspace with larger batch exports? Upgrade anytime
                      while keeping the free tier open for everyone.
                    </p>
                    <ul className="feature-list">
                      <li>
                        <Check size={16} />
                        Hides every ad and sponsor slot across all tools.
                      </li>
                      <li>
                        <Check size={16} />
                        Unlocks up to {SITE_CONFIG.monetization.limits.proBatchImages} images per
                        compression batch with ZIP export.
                      </li>
                      <li>
                        <Check size={16} />
                        Local pricing in {CURRENCIES[currency].label} — monthly or yearly.
                      </li>
                    </ul>
                    <button
                      type="button"
                      className="btn btn-primary btn-block"
                      style={{ marginTop: 'auto' }}
                      onClick={() => setProOpen(true)}
                    >
                      <Sparkles size={15} />
                      {isPro ? 'Manage Pro preview' : 'View Pro pricing'}
                    </button>
                  </article>
                )}
              </section>
            </>
          ) : (
            <>
              <div className="tool-rail" aria-label="Switch tool">
                {TOOLS.map((tool) => {
                  const Icon = TOOL_ICONS[tool.id] || Braces;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      className={`rail-pill ${tool.id === activeToolId ? 'active' : ''}`}
                      onClick={() => openTool(tool.id)}
                    >
                      <Icon size={14} /> {tool.shortName}
                    </button>
                  );
                })}
              </div>

              <div className="tool-view-head">
                <button type="button" className="breadcrumb" onClick={() => openTool(null)}>
                  <ArrowLeft size={14} /> All tools
                </button>
                <div className="tool-view-title-row">
                  <div>
                    <h1>{activeTool.name}</h1>
                    <p>{activeTool.description}</p>
                  </div>
                  <span className="local-badge">
                    <Lock size={13} /> Runs 100% locally
                  </span>
                </div>
              </div>

              <section className="workspace-card" aria-label={`${activeTool.name} workspace`}>
                {renderToolBody()}
              </section>

              <AdSlot
                slotKey="bottomBanner"
                isPro={isPro}
                onUpgradeClick={() => setProOpen(true)}
              />

              <section className="seo-section">
                <div className="info-panel">
                  <h2 style={{ fontSize: 18 }}>How to use {activeTool.name}</h2>
                  <ol className="steps-list">
                    {activeTool.steps.map((step, idx) => (
                      <li key={idx}>
                        <span className="step-num">{idx + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="info-panel">
                  <h2 style={{ fontSize: 18 }}>Frequently asked questions</h2>
                  <div className="faq-list">
                    {activeTool.faqs.map((faq, idx) => (
                      <details key={idx} className="faq-item" open={idx === 0}>
                        <summary>
                          <span>{faq.q}</span>
                          <ChevronDown size={15} color="var(--text-muted)" />
                        </summary>
                        <p>{faq.a}</p>
                      </details>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>{SITE_CONFIG.brandName}</strong> · Free, privacy-first browser utilities.
          </div>
          <div className="footer-links">
            <button type="button" className="footer-link" onClick={() => setInfoPage('privacy')}>
              Privacy Policy
            </button>
            <button type="button" className="footer-link" onClick={() => setInfoPage('terms')}>
              Terms
            </button>
            <button type="button" className="footer-link" onClick={() => setInfoPage('contact')}>
              Contact
            </button>
            {SITE_CONFIG.monetization.proEnabled && (
              <button type="button" className="footer-link" onClick={() => setProOpen(true)}>
                Pro Pricing
              </button>
            )}
          </div>
        </div>
      </footer>

      {SITE_CONFIG.monetization.proEnabled && (
        <ProModal
          isOpen={proOpen}
          isPro={isPro}
          currency={currency}
          onCurrencyChange={handleCurrencyChange}
          onClose={() => setProOpen(false)}
          onNotify={notify}
        />
      )}

      <InfoModal pageKey={infoPage} onClose={() => setInfoPage(null)} />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={15} color="var(--accent)" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
