/**
 * Central site, currency & monetization configuration.
 * Update these values before deploying to start earning from ads and Pro upgrades.
 */
export const CURRENCIES = {
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'USD ($)',
    locale: 'en-US',
    monthlyPrice: 5,
    yearlyPrice: 39,
    monthlyCheckoutUrl: '', // Paste Stripe / LemonSqueezy link here
    yearlyCheckoutUrl: '',
    paymentNote: 'Cards, Apple Pay & Google Pay supported once checkout links are connected.',
  },
  INR: {
    code: 'INR',
    symbol: '₹',
    label: 'INR (₹)',
    locale: 'en-IN',
    monthlyPrice: 199,
    yearlyPrice: 1499,
    monthlyCheckoutUrl: '', // Paste Razorpay Payment Page link here
    yearlyCheckoutUrl: '',
    paymentNote: 'UPI, PhonePe, GPay, cards & netbanking supported via Razorpay links.',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: 'EUR (€)',
    locale: 'de-DE',
    monthlyPrice: 5,
    yearlyPrice: 39,
    monthlyCheckoutUrl: '',
    yearlyCheckoutUrl: '',
    paymentNote: 'Cards & SEPA supported once checkout links are connected.',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: 'GBP (£)',
    locale: 'en-GB',
    monthlyPrice: 4,
    yearlyPrice: 32,
    monthlyCheckoutUrl: '',
    yearlyCheckoutUrl: '',
    paymentNote: 'Cards & Apple Pay supported once checkout links are connected.',
  },
};

export const DEFAULT_CURRENCY = 'USD';

export function formatMoney(amount, currencyCode = DEFAULT_CURRENCY, decimals = 0) {
  const cur = CURRENCIES[currencyCode] || CURRENCIES[DEFAULT_CURRENCY];
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat(cur.locale, {
      style: 'currency',
      currency: cur.code,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(safe);
  } catch {
    return `${cur.symbol}${safe.toFixed(decimals)}`;
  }
}

export const SITE_CONFIG = {
  brandName: 'Skyraor',
  tagline: 'Fast, private tools that run right in your browser.',
  domain: 'https://skyraor.vercel.app',
  contactEmail: 'contact.skyraor@gmail.com',

  /**
   * Google AdSense (or compatible display ads).
   * 1. Set adsEnabled: true once approved.
   * 2. Paste your ca-pub-... ID and real ad unit slot IDs below.
   * 3. Add the AdSense loader script to index.html.
   */
  monetization: {
    proEnabled: false, // Set to true when payment links are ready
    adsEnabled: true,
    showAdPlaceholders: false,
    adsenseClient: '', // e.g. 'ca-pub-1234567890123456'
    adSlots: {
      topBanner: '',
      bottomBanner: '',
      sidebarCard: '',
    },
    /**
     * Adsterra / Custom Banner Ad Units (works on vercel.app without a custom domain).
     */
    customAds: {
      topBanner: {
        key: '4662f95947da8fd322ad99ce82c68b93',
        width: 728,
        height: 90,
        invokeUrl: 'https://bauval.org/22/4662f95947da8fd322ad99ce82c68b93',
      },
      bottomBanner: {
        key: '4662f95947da8fd322ad99ce82c68b93',
        width: 728,
        height: 90,
        invokeUrl: 'https://bauval.org/22/4662f95947da8fd322ad99ce82c68b93',
      },
    },
    sponsorCtaUrl: '#pro',

    proPricing: {
      yearlySavingsLabel: 'Save 35%',
    },

    limits: {
      freeBatchImages: 5,
      proBatchImages: 50,
    },
  },
};
