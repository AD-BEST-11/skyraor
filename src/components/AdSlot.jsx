import { useEffect, useRef } from 'react';
import { SITE_CONFIG } from '../config/site';

/**
 * Supports Google AdSense, custom banner ad networks (e.g. Adsterra),
 * or clean Sponsor fallback. Automatically hides for Pro users.
 */
export default function AdSlot({ slotKey = 'topBanner', isPro, onUpgradeClick }) {
  const adRef = useRef(null);
  const customFrameRef = useRef(null);
  const {
    adsEnabled,
    showAdPlaceholders,
    adsenseClient,
    adSlots,
    customAds = {},
  } = SITE_CONFIG.monetization;

  const slotId = adSlots[slotKey];
  const hasAdsenseUnit = Boolean(adsenseClient && slotId);
  const customUnit = customAds[slotKey];
  const hasCustomUnit = Boolean(customUnit && customUnit.key && customUnit.invokeUrl);

  useEffect(() => {
    if (!adsEnabled || isPro || !hasAdsenseUnit) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script not loaded or blocked
    }
  }, [adsEnabled, isPro, hasAdsenseUnit, slotId]);

  useEffect(() => {
    if (!adsEnabled || isPro || !hasCustomUnit || !customFrameRef.current) return;
    const container = customFrameRef.current;
    container.innerHTML = '';

    const iframe = document.createElement('iframe');
    iframe.title = 'Advertisement';
    iframe.width = String(customUnit.width || 728);
    iframe.height = String(customUnit.height || 90);
    iframe.style.border = 'none';
    iframe.style.maxWidth = '100%';
    iframe.style.overflow = 'hidden';
    iframe.scrolling = 'no';
    iframe.srcdoc = `<!doctype html><html><body style="margin:0;display:flex;justify-content:center;align-items:center;background:transparent;"><script>atOptions={'key':'${customUnit.key}','format':'iframe','height':${Number(customUnit.height) || 90},'width':${Number(customUnit.width) || 728},'params':{}};<\/script><script src="${customUnit.invokeUrl}"><\/script></body></html>`;
    container.appendChild(iframe);

    return () => {
      container.innerHTML = '';
    };
  }, [adsEnabled, isPro, hasCustomUnit, customUnit]);

  if (!adsEnabled || isPro) return null;

  if (hasAdsenseUnit) {
    return (
      <div className="ad-slot" style={{ borderStyle: 'solid', justifyContent: 'center' }}>
        <ins
          ref={adRef}
          className="adsbygoogle"
          style={{ display: 'block', width: '100%' }}
          data-ad-client={adsenseClient}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  if (hasCustomUnit) {
    return (
      <aside
        className="ad-slot"
        aria-label="Advertisement"
        style={{ borderStyle: 'solid', justifyContent: 'center', overflowX: 'auto' }}
      >
        <div ref={customFrameRef} style={{ display: 'flex', justifyContent: 'center', width: '100%' }} />
      </aside>
    );
  }

  if (!showAdPlaceholders) return null;

  return (
    <aside className="ad-slot" aria-label="Sponsor placement">
      <div>
        <span className="ad-slot-label">Sponsor / Partner</span>
        <div className="ad-slot-text">
          Want to feature your product or service to {SITE_CONFIG.brandName} users? Email{' '}
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}?subject=Sponsor%20${SITE_CONFIG.brandName}`}
            style={{ color: 'var(--accent)', fontWeight: 600 }}
          >
            {SITE_CONFIG.contactEmail}
          </a>
          .
        </div>
      </div>
      <button type="button" className="ad-slot-cta" onClick={onUpgradeClick}>
        Remove ads with Pro
      </button>
    </aside>
  );
}
