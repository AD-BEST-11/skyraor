import { useEffect, useRef } from 'react';
import { SITE_CONFIG } from '../config/site';

/**
 * AdSense-ready, non-intrusive ad slot component.
 * Automatically hides when the user is on the Pro tier.
 */
export default function AdSlot({ slotKey = 'topBanner', isPro, onUpgradeClick }) {
  const adRef = useRef(null);
  const { adsEnabled, showAdPlaceholders, adsenseClient, adSlots } = SITE_CONFIG.monetization;
  const slotId = adSlots[slotKey];
  const hasLiveUnit = Boolean(adsenseClient && slotId);

  useEffect(() => {
    if (!adsEnabled || isPro || !hasLiveUnit) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script not loaded or blocked
    }
  }, [adsEnabled, isPro, hasLiveUnit, slotId]);

  if (!adsEnabled || isPro) return null;

  if (hasLiveUnit) {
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
