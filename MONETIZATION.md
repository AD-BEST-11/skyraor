# Deploying & Earning Money with SnapKit

SnapKit is built as a **100% frontend-only** utility suite. That means:
- **\$0 hosting cost** on Vercel, Netlify, Cloudflare Pages, or GitHub Pages.
- **Zero server load or storage bills**, even if 100,000 people compress images or merge PDFs.
- **Built-in monetization** via non-intrusive display ads + an optional ad-free **Pro** tier.

---

## 1. Deploy for Free (2 Minutes)

Run a production build locally to verify:
```bash
npm run build
```

Then deploy the `dist/` folder using any free static host:
- **Cloudflare Pages** (recommended — unlimited free bandwidth)
- **Vercel** (`npx vercel --prod`)
- **Netlify** (drag & drop `dist/` folder or connect a GitHub repo)

Connect a custom domain (e.g. `snapkit.tools`) — required before applying for Google AdSense.
After connecting your domain, update `domain` and `contactEmail` inside [`src/config/site.js`](src/config/site.js) as well as the domain URL inside `public/robots.txt` and `public/sitemap.xml`.

---

## 2. Turn On Ad Revenue (Google AdSense or Direct Sponsors)

1. Apply for **Google AdSense** once your site is live on a custom domain with the included **Privacy Policy**, **Terms**, and **Contact** modals (already built in!).
2. Once approved, paste the AdSense `<script>` loader into `index.html`.
3. Create two responsive display ad units (`topBanner`, `bottomBanner`).
4. Paste your publisher ID (`ca-pub-...`) and slot IDs into `src/config/site.js`:
   ```js
   adsenseClient: 'ca-pub-XXXXXXXXXXXX',
   adSlots: {
     topBanner: '1234567890',
     bottomBanner: '0987654321',
   },
   showAdPlaceholders: false,
   ```
5. You can also sell **direct banner sponsorships** to SaaS companies or freelancers once you get steady traffic (often pays 5–10× more than display ads).

---

## 3. Connect Pro Payments (Stripe / LemonSqueezy / Razorpay)

No backend is needed to start collecting payments:
1. Create a Monthly and Yearly payment link in:
   - **Razorpay Payment Pages** (great for UPI + cards in India)
   - **LemonSqueezy** or **Gumroad** (handles global taxes automatically)
   - **Stripe Payment Links**
2. Paste both URLs into `src/config/site.js`:
   ```js
   monthlyCheckoutUrl: 'https://...',
   yearlyCheckoutUrl: 'https://...',
   ```
3. Optional next step: when you want automated account-based license verification across devices, connect a lightweight Cloudflare Worker or Supabase table.

---

## 4. How to Get Real Users (Traffic = Revenue)

Utility websites earn best from **high-intent search traffic**:
1. **Submit `sitemap.xml` to Google Search Console** the day you launch.
2. **Add dedicated SEO pages** (e.g. separate URL routes like `/compress-jpg-to-50kb`, `/merge-pdf-free`, `/wifi-qr-code-generator`) — long-tail searches convert faster and have lower competition.
3. **Share genuinely useful demos** on Reddit (`r/SideProject`, `r/InternetIsBeautiful`, `r/webdev`), Product Hunt, X/Twitter, LinkedIn, and student/freelancer WhatsApp/Telegram groups.
4. **Add one new requested tool per week** (e.g., Image to Base64, Invoice Generator, EMI/SIP Calculator, Markdown Previewer, Resume ATS Checker).
