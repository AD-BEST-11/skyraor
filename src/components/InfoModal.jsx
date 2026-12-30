import { X, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

const PAGES = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      `${SITE_CONFIG.brandName} is built with a local-first architecture. Files and data you enter into any of our 15 tools — including the Image Compressor, Exam Photo Maker, PDF Tools, Invoice Generator, Resume Builder, Calculators, Typing Test, QR Generator, JSON Formatter, Text Tools, Password Generator, and Color Checker — are processed directly inside your browser using JavaScript.`,
      'We do not upload, store, inspect, or sell your documents, photos, resumes, invoices, passwords, or text inputs on any server.',
      'Local storage is used strictly on your device to remember simple preferences such as theme, selected currency, and Pro preview state. If display advertising (such as Google AdSense) is enabled, third-party ad networks may use cookies in accordance with their respective privacy policies.',
    ],
  },
  terms: {
    title: 'Terms of Use',
    body: [
      `${SITE_CONFIG.brandName} tools are provided "as is" for everyday personal and commercial use without watermarks. You retain full ownership of all files and outputs you generate.`,
      'Please verify important outputs (such as merged PDFs, compressed images, invoices, resumes, or printed QR codes) before publishing or distributing them.',
      'Automated scraping, abusive reselling of the interface, or attempting to bypass optional Pro features is not permitted.',
    ],
  },
  contact: {
    title: 'Contact & Feedback',
    body: [
      'Have a tool request, spotted a bug, or interested in sponsoring a banner slot on this site?',
      `Reach out anytime at ${SITE_CONFIG.contactEmail}.`,
      'We typically respond within 1–2 business days.',
    ],
  },
};

export default function InfoModal({ pageKey, onClose }) {
  if (!pageKey || !PAGES[pageKey]) return null;
  const content = PAGES[pageKey];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="info-modal-title">
      <div className="modal-card modal-sm">
        <div className="modal-head">
          <div>
            <h2 id="info-modal-title">{content.title}</h2>
            <p>{SITE_CONFIG.brandName} documentation</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'grid', gap: 12, fontSize: 14.5, color: 'var(--text-secondary)' }}>
          {content.body.map((paragraph, idx) => (
            <p key={idx} style={{ margin: 0 }}>
              {paragraph}
            </p>
          ))}
        </div>

        <div className="notice success" style={{ marginTop: 18 }}>
          <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>100% client-side processing — zero file uploads.</span>
        </div>
      </div>
    </div>
  );
}
