import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Link2, Wifi, Mail, Phone, FileCode } from 'lucide-react';
import { downloadBlob, downloadDataUrl } from '../../utils/format';

export default function QrGenerator({ onNotify }) {
  const [kind, setKind] = useState('url');
  const [text, setText] = useState('https://skyraor.example.com');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiEnc, setWifiEnc] = useState('WPA');
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [phoneNum, setPhoneNum] = useState('');
  const [waMode, setWaMode] = useState(true);

  const [fgColor, setFgColor] = useState('#18181b');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [size, setSize] = useState(320);
  const [ecc, setEcc] = useState('M');
  const [margin, setMargin] = useState(2);

  const canvasRef = useRef(null);

  const payload = useMemo(() => {
    if (kind === 'url') return text.trim() || 'https://skyraor.example.com';
    if (kind === 'wifi') {
      const ssid = wifiSsid.trim();
      if (!ssid) return 'WIFI:T:WPA;S:MyNetwork;P:password;;';
      return `WIFI:T:${wifiEnc};S:${ssid};P:${wifiPass};;`;
    }
    if (kind === 'email') {
      const to = emailTo.trim() || 'hello@example.com';
      const qs = emailSubject.trim() ? `?subject=${encodeURIComponent(emailSubject.trim())}` : '';
      return `mailto:${to}${qs}`;
    }
    const digits = phoneNum.replace(/[^\d+]/g, '');
    if (waMode) {
      return `https://wa.me/${digits.replace(/^\+/, '') || '919876543210'}`;
    }
    return `tel:${digits || '+15551234567'}`;
  }, [kind, text, wifiSsid, wifiPass, wifiEnc, emailTo, emailSubject, phoneNum, waMode]);

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, payload, {
      width: size,
      margin,
      errorCorrectionLevel: ecc,
      color: { dark: fgColor, light: bgColor },
    }).catch(() => {});
  }, [payload, size, margin, ecc, fgColor, bgColor]);

  const downloadPng = async () => {
    const dataUrl = await QRCode.toDataURL(payload, {
      width: Math.max(size, 640),
      margin,
      errorCorrectionLevel: ecc,
      color: { dark: fgColor, light: bgColor },
    });
    downloadDataUrl(dataUrl, 'skyraor-qr-code.png');
    onNotify('Downloaded high-resolution PNG QR code.');
  };

  const downloadSvg = async () => {
    const svgString = await QRCode.toString(payload, {
      type: 'svg',
      margin,
      errorCorrectionLevel: ecc,
      color: { dark: fgColor, light: bgColor },
    });
    downloadBlob(new Blob([svgString], { type: 'image/svg+xml' }), 'skyraor-qr-code.svg');
    onNotify('Downloaded print-ready SVG QR code.');
  };

  return (
    <div className="two-col-tool">
      <div>
        <div className="segmented" role="tablist" aria-label="QR code content type">
          <button
            type="button"
            role="tab"
            aria-selected={kind === 'url'}
            className={`seg-btn ${kind === 'url' ? 'active' : ''}`}
            onClick={() => setKind('url')}
          >
            <Link2 size={14} /> URL / Text
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={kind === 'wifi'}
            className={`seg-btn ${kind === 'wifi' ? 'active' : ''}`}
            onClick={() => setKind('wifi')}
          >
            <Wifi size={14} /> Wi-Fi
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={kind === 'email'}
            className={`seg-btn ${kind === 'email' ? 'active' : ''}`}
            onClick={() => setKind('email')}
          >
            <Mail size={14} /> Email
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={kind === 'phone'}
            className={`seg-btn ${kind === 'phone' ? 'active' : ''}`}
            onClick={() => setKind('phone')}
          >
            <Phone size={14} /> Phone / WA
          </button>
        </div>

        <div style={{ display: 'grid', gap: 14 }}>
          {kind === 'url' && (
            <div className="field">
              <label htmlFor="qr-url">Website URL or plain text</label>
              <textarea
                id="qr-url"
                className="textarea"
                style={{ minHeight: 96 }}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="https://yourwebsite.com"
              />
            </div>
          )}

          {kind === 'wifi' && (
            <>
              <div className="field">
                <label htmlFor="qr-ssid">Network name (SSID)</label>
                <input
                  id="qr-ssid"
                  className="input"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="CafeGuest"
                />
              </div>
              <div className="controls-bar" style={{ margin: 0, padding: 14 }}>
                <div className="field">
                  <label htmlFor="qr-wpass">Password</label>
                  <input
                    id="qr-wpass"
                    className="input"
                    value={wifiPass}
                    onChange={(e) => setWifiPass(e.target.value)}
                    placeholder="Optional for open Wi-Fi"
                  />
                </div>
                <div className="field">
                  <label htmlFor="qr-wenc">Security</label>
                  <select
                    id="qr-wenc"
                    className="select"
                    value={wifiEnc}
                    onChange={(e) => setWifiEnc(e.target.value)}
                  >
                    <option value="WPA">WPA / WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">None (Open)</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {kind === 'email' && (
            <>
              <div className="field">
                <label htmlFor="qr-email">Recipient email</label>
                <input
                  id="qr-email"
                  type="email"
                  className="input"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="hello@business.com"
                />
              </div>
              <div className="field">
                <label htmlFor="qr-subject">Subject (optional)</label>
                <input
                  id="qr-subject"
                  className="input"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Inquiry from QR flyer"
                />
              </div>
            </>
          )}

          {kind === 'phone' && (
            <>
              <div className="field">
                <label htmlFor="qr-phone">Phone number with country code</label>
                <input
                  id="qr-phone"
                  className="input mono"
                  value={phoneNum}
                  onChange={(e) => setPhoneNum(e.target.value)}
                  placeholder="+91 9876543210"
                />
              </div>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={waMode}
                  onChange={(e) => setWaMode(e.target.checked)}
                />
                Open directly in WhatsApp chat (wa.me link)
              </label>
            </>
          )}

          <div className="controls-bar" style={{ margin: '6px 0 0' }}>
            <div className="field">
              <label htmlFor="qr-fg">Foreground color</label>
              <div className="color-input-row">
                <input
                  id="qr-fg"
                  type="color"
                  className="color-swatch-input"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                />
                <input
                  className="input mono"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  aria-label="Foreground hex"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="qr-bg">Background color</label>
              <div className="color-input-row">
                <input
                  id="qr-bg"
                  type="color"
                  className="color-swatch-input"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                />
                <input
                  className="input mono"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  aria-label="Background hex"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="qr-size">Resolution</label>
              <select
                id="qr-size"
                className="select"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
              >
                <option value={240}>240 px (Compact)</option>
                <option value={320}>320 px (Standard)</option>
                <option value={512}>512 px (Crisp HD)</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="qr-ecc">Error correction</label>
              <select
                id="qr-ecc"
                className="select"
                value={ecc}
                onChange={(e) => setEcc(e.target.value)}
              >
                <option value="L">Low (7%)</option>
                <option value="M">Medium (15%)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30%)</option>
              </select>
            </div>
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={margin > 0}
              onChange={(e) => setMargin(e.target.checked ? 2 : 0)}
            />
            Include quiet-zone border (recommended for reliable scanning)
          </label>
        </div>
      </div>

      <div className="qr-preview-box">
        <div className="qr-frame">
          <canvas ref={canvasRef} aria-label="Live QR code preview" />
        </div>
        <div
          style={{
            fontSize: 12,
            color: 'var(--text-muted)',
            maxWidth: '100%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          className="mono"
          title={payload}
        >
          {payload}
        </div>
        <div className="btn-group" style={{ width: '100%' }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={downloadPng}
          >
            <Download size={15} /> PNG
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ flex: 1 }}
            onClick={downloadSvg}
          >
            <FileCode size={15} /> SVG
          </button>
        </div>
      </div>
    </div>
  );
}
