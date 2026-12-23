import { useMemo, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, Plus, Trash2 } from 'lucide-react';
import { CURRENCIES, formatMoney } from '../../config/site';
import { downloadBlob } from '../../utils/format';

function pdfSafeMoney(amount, currencyCode) {
  const safeNum = Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const prefixMap = {
    USD: '$',
    EUR: 'EUR ',
    GBP: 'GBP ',
    INR: 'INR ',
  };
  return `${prefixMap[currencyCode] || `${currencyCode} `}${safeNum}`;
}

export default function InvoiceGenerator({ currency, onNotify }) {
  const [businessName, setBusinessName] = useState('Studio North');
  const [businessEmail, setBusinessEmail] = useState('billing@studionorth.co');
  const [clientName, setClientName] = useState('Acme Retail Ltd.');
  const [invoiceNumber, setInvoiceNumber] = useState('INV-2026-001');
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [taxRate, setTaxRate] = useState(18);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('Payment due within 14 days. Thank you for your business.');
  const [items, setItems] = useState([
    { id: 1, description: 'Website design & responsive setup', qty: 1, price: 450 },
    { id: 2, description: 'SEO metadata & speed optimization', qty: 1, price: 150 },
  ]);
  const [busy, setBusy] = useState(false);

  const cur = CURRENCIES[currency] || CURRENCIES.USD;

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.price) || 0),
      0
    );
    const discVal = Math.max(0, Number(discount) || 0);
    const taxable = Math.max(0, subtotal - discVal);
    const taxVal = (taxable * Math.max(0, Number(taxRate) || 0)) / 100;
    const grandTotal = taxable + taxVal;
    return { subtotal, discVal, taxVal, grandTotal };
  }, [items, discount, taxRate]);

  const updateItem = (id, field, value) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: Date.now(), description: '', qty: 1, price: 0 },
    ]);
  };

  const removeItem = (id) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));
  };

  const exportPdf = async () => {
    setBusy(true);
    try {
      const pdf = await PDFDocument.create();
      const page = pdf.addPage([595.28, 841.89]); // A4
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

      const ink = rgb(0.09, 0.09, 0.11);
      const muted = rgb(0.38, 0.38, 0.42);
      const teal = rgb(0.06, 0.46, 0.43);
      const line = rgb(0.88, 0.88, 0.86);

      const left = 48;
      const right = 547;
      let y = 785;

      page.drawText('INVOICE', { x: left, y, size: 24, font: fontBold, color: teal });
      page.drawText(invoiceNumber || 'INV-001', {
        x: right - fontBold.widthOfTextAtSize(invoiceNumber || 'INV-001', 12),
        y: y + 4,
        size: 12,
        font: fontBold,
        color: ink,
      });

      y -= 28;
      page.drawText(businessName || 'Your Business', { x: left, y, size: 12, font: fontBold, color: ink });
      const dateStr = `Date: ${issueDate}`;
      page.drawText(dateStr, {
        x: right - font.widthOfTextAtSize(dateStr, 10),
        y,
        size: 10,
        font,
        color: muted,
      });

      y -= 16;
      if (businessEmail) {
        page.drawText(businessEmail, { x: left, y, size: 10, font, color: muted });
      }

      y -= 32;
      page.drawText('BILL TO', { x: left, y, size: 9, font: fontBold, color: muted });
      y -= 16;
      page.drawText(clientName || 'Client Name', { x: left, y, size: 12, font: fontBold, color: ink });

      // Table Header
      y -= 34;
      page.drawRectangle({ x: left, y: y - 6, width: right - left, height: 26, color: rgb(0.95, 0.96, 0.95) });
      page.drawText('Description', { x: left + 10, y: y + 3, size: 10, font: fontBold, color: ink });
      page.drawText('Qty', { x: 340, y: y + 3, size: 10, font: fontBold, color: ink });
      page.drawText('Price', { x: 395, y: y + 3, size: 10, font: fontBold, color: ink });
      page.drawText('Total', { x: 472, y: y + 3, size: 10, font: fontBold, color: ink });

      y -= 26;
      for (const it of items) {
        const desc = (it.description || 'Item').slice(0, 48);
        const qtyStr = String(Number(it.qty) || 0);
        const priceStr = pdfSafeMoney(it.price, currency);
        const rowTotal = pdfSafeMoney((Number(it.qty) || 0) * (Number(it.price) || 0), currency);

        page.drawText(desc, { x: left + 10, y, size: 10, font, color: ink });
        page.drawText(qtyStr, { x: 340, y, size: 10, font, color: ink });
        page.drawText(priceStr, { x: 395, y, size: 10, font, color: ink });
        page.drawText(rowTotal, { x: 472, y, size: 10, font, color: ink });

        y -= 12;
        page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 0.6, color: line });
        y -= 18;
      }

      // Totals Block
      y -= 10;
      const drawTotalRow = (label, value, bold = false) => {
        const f = bold ? fontBold : font;
        const size = bold ? 12 : 10;
        page.drawText(label, { x: 360, y, size, font: f, color: bold ? ink : muted });
        const w = f.widthOfTextAtSize(value, size);
        page.drawText(value, { x: right - w, y, size, font: f, color: bold ? teal : ink });
        y -= bold ? 24 : 18;
      };

      drawTotalRow('Subtotal', pdfSafeMoney(totals.subtotal, currency));
      if (totals.discVal > 0) {
        drawTotalRow('Discount', `-${pdfSafeMoney(totals.discVal, currency)}`);
      }
      if (Number(taxRate) > 0) {
        drawTotalRow(`Tax (${taxRate}%)`, pdfSafeMoney(totals.taxVal, currency));
      }
      page.drawLine({ start: { x: 360, y: y + 8 }, end: { x: right, y: y + 8 }, thickness: 1, color: line });
      drawTotalRow('Total Due', pdfSafeMoney(totals.grandTotal, currency), true);

      if (notes.trim()) {
        y = Math.max(90, y - 24);
        page.drawText('NOTES / PAYMENT DETAILS', { x: left, y, size: 9, font: fontBold, color: muted });
        y -= 15;
        page.drawText(notes.trim().slice(0, 110), { x: left, y, size: 10, font, color: ink });
      }

      const bytes = await pdf.save();
      downloadBlob(
        new Blob([bytes], { type: 'application/pdf' }),
        `${(invoiceNumber || 'invoice').replace(/[^a-z0-9-_]/gi, '_')}.pdf`
      );
      onNotify('Downloaded invoice PDF (zero watermarks).');
    } catch {
      onNotify('Could not generate invoice PDF. Check your inputs.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="two-col-tool">
      <div style={{ display: 'grid', gap: 14 }}>
        <div className="controls-bar" style={{ margin: 0, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          <div className="field">
            <label htmlFor="inv-biz">Your business name</label>
            <input
              id="inv-biz"
              className="input"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="inv-email">Email / phone</label>
            <input
              id="inv-email"
              className="input"
              value={businessEmail}
              onChange={(e) => setBusinessEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="inv-client">Bill to (client)</label>
            <input
              id="inv-client"
              className="input"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="inv-num">Invoice #</label>
            <input
              id="inv-num"
              className="input mono"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="inv-date">Issue date</label>
            <input
              id="inv-date"
              type="date"
              className="input"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="inv-tax">Tax % / Discount ({cur.symbol})</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                id="inv-tax"
                type="number"
                min="0"
                max="100"
                className="input mono"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                aria-label="Tax percent"
              />
              <input
                type="number"
                min="0"
                className="input mono"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="Disc."
                aria-label="Discount amount"
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="field-label">Line items</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
              <Plus size={14} /> Add item
            </button>
          </div>
          {items.map((it) => (
            <div key={it.id} className="invoice-item-row">
              <input
                className="input"
                placeholder="Service or product"
                value={it.description}
                onChange={(e) => updateItem(it.id, 'description', e.target.value)}
              />
              <input
                type="number"
                min="1"
                className="input mono"
                value={it.qty}
                onChange={(e) => updateItem(it.id, 'qty', e.target.value)}
                aria-label="Quantity"
              />
              <input
                type="number"
                min="0"
                className="input mono"
                value={it.price}
                onChange={(e) => updateItem(it.id, 'price', e.target.value)}
                aria-label="Unit price"
              />
              <button
                type="button"
                className="icon-btn"
                style={{ width: 36, height: 38 }}
                onClick={() => removeItem(it.id)}
                disabled={items.length === 1}
                aria-label="Remove line item"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="field">
          <label htmlFor="inv-notes">Payment notes / UPI ID / bank details</label>
          <input
            id="inv-notes"
            className="input"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. UPI: name@upi or bank details"
          />
        </div>
      </div>

      {/* Live Preview */}
      <div className="invoice-preview-card">
        <div className="invoice-preview-head">
          <div>
            <div className="invoice-preview-title">INVOICE</div>
            <div style={{ fontWeight: 600, marginTop: 4 }}>{businessName || 'Your Business'}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{businessEmail}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="mono" style={{ fontWeight: 600, fontSize: 13 }}>{invoiceNumber}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>{issueDate}</div>
          </div>
        </div>

        <div style={{ margin: '14px 0', fontSize: 13 }}>
          <div className="stat-label">Bill to</div>
          <strong>{clientName || 'Client Name'}</strong>
        </div>

        <div className="invoice-preview-table tabular">
          {items.map((it) => (
            <div key={it.id} className="invoice-preview-row">
              <span>
                {it.description || 'Item'} <small style={{ color: 'var(--text-muted)' }}>×{it.qty}</small>
              </span>
              <strong>{formatMoney((Number(it.qty) || 0) * (Number(it.price) || 0), currency, 2)}</strong>
            </div>
          ))}
        </div>

        <div className="calc-rows tabular" style={{ marginTop: 12 }}>
          <div>
            <span>Subtotal</span>
            <strong>{formatMoney(totals.subtotal, currency, 2)}</strong>
          </div>
          {totals.discVal > 0 && (
            <div>
              <span>Discount</span>
              <strong>−{formatMoney(totals.discVal, currency, 2)}</strong>
            </div>
          )}
          {Number(taxRate) > 0 && (
            <div>
              <span>Tax ({taxRate}%)</span>
              <strong>{formatMoney(totals.taxVal, currency, 2)}</strong>
            </div>
          )}
          <div className="calc-total-row">
            <span>Total due ({cur.code})</span>
            <strong>{formatMoney(totals.grandTotal, currency, 2)}</strong>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-block"
          style={{ marginTop: 16 }}
          disabled={busy}
          onClick={exportPdf}
        >
          <Download size={15} /> {busy ? 'Generating PDF…' : 'Download PDF Invoice'}
        </button>
      </div>
    </div>
  );
}
