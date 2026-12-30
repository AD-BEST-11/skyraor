export const CATEGORIES = [
  { id: 'all', label: 'All tools' },
  { id: 'media', label: 'Images & PDF' },
  { id: 'finance', label: 'Finance & Business' },
  { id: 'share', label: 'QR & Code' },
  { id: 'write', label: 'Text & Security' },
];

export const TOOLS = [
  {
    id: 'image-compressor',
    name: 'Image Compressor',
    shortName: 'Images',
    category: 'media',
    tagline: 'Shrink JPG, PNG & WebP — including exact 20KB / 50KB targets.',
    description:
      'Compress by quality or hit exact KB sizes (20KB signature, 50KB passport photo, 100KB forms) locally with live comparison and ZIP download.',
    metaTitle: 'Free Image Compressor & Resizer — Skyraor',
    metaDescription:
      'Compress and resize JPG, PNG, and WebP images right in your browser with zero uploads. Instant quality preview and batch ZIP export.',
    accent: '#0f766e',
    popular: true,
    steps: [
      'Drop one or more JPG, PNG, or WebP images into the workspace.',
      'Adjust the quality slider, output format, or maximum width.',
      'Compare file sizes and download individually or together as a ZIP.',
    ],
    faqs: [
      {
        q: 'Are my photos uploaded to a server?',
        a: 'No. Every image is compressed using your browser’s built-in Canvas engine, so your photos never leave your device.',
      },
      {
        q: 'Which format gives the smallest file size?',
        a: 'WebP typically reduces photo sizes by 25–45% compared to JPEG at the same visual quality and works across all modern browsers.',
      },
      {
        q: 'What does Pro unlock here?',
        a: 'Pro removes ads across the site and increases batch image processing from 5 images at a time to 50 images per run.',
      },
    ],
  },
  {
    id: 'pdf-tools',
    name: 'PDF Merge & Split',
    shortName: 'PDF Tools',
    category: 'media',
    tagline: 'Combine PDFs, extract pages, or turn images into PDF.',
    description:
      'Reorder and merge multiple PDF files, pull out specific page ranges, or convert photos into a clean printable PDF.',
    metaTitle: 'Free PDF Merger, Splitter & Image to PDF — Skyraor',
    metaDescription:
      'Merge PDFs, split or extract specific pages, and convert JPG/PNG images to PDF privately in your browser. No file uploads.',
    accent: '#b45309',
    popular: true,
    steps: [
      'Choose Merge PDFs, Split / Extract, or Images to PDF.',
      'Add your files, reorder items or specify pages like 1-3, 5.',
      'Click the build button to generate and download your new PDF instantly.',
    ],
    faqs: [
      {
        q: 'Is there a file size limit or watermark?',
        a: 'There are no watermarks on any exported PDF. Because processing runs locally, speed depends only on your device memory.',
      },
      {
        q: 'Can I rearrange PDFs before merging?',
        a: 'Yes. Use the up and down arrows beside each file to set the exact order before combining.',
      },
      {
        q: 'Are encrypted or password-protected PDFs supported?',
        a: 'Currently, standard unlocked PDFs are supported. Unlock password-protected PDFs before merging or splitting.',
      },
    ],
  },
  {
    id: 'qr-generator',
    name: 'QR Code Generator',
    shortName: 'QR Codes',
    category: 'share',
    tagline: 'Create custom PNG & vector SVG codes for any link or Wi-Fi.',
    description:
      'Generate crisp QR codes for URLs, Wi-Fi networks, email, or WhatsApp with custom colors, error correction, and print-ready SVG export.',
    metaTitle: 'Free QR Code Generator (PNG & SVG) — Skyraor',
    metaDescription:
      'Create custom QR codes for links, Wi-Fi, email, and WhatsApp. Customize colors and download high-res PNG or vector SVG files.',
    accent: '#1d4ed8',
    popular: true,
    steps: [
      'Pick a content type (URL/Text, Wi-Fi, Email, or Phone/WhatsApp).',
      'Fill in your details and adjust colors, resolution, or error correction.',
      'Download a crisp PNG for screens or scalable SVG for print.',
    ],
    faqs: [
      {
        q: 'Do these QR codes ever expire?',
        a: 'Never. Static QR codes encode your exact link or text directly inside the pattern, so they work forever with no redirect service.',
      },
      {
        q: 'Which format should I use for flyers and packaging?',
        a: 'Download the SVG file — it scales infinitely without turning blurry at any print size.',
      },
      {
        q: 'Why does contrast matter for QR codes?',
        a: 'Phone cameras scan dark foreground modules on a light background most reliably. Always test-scan custom color pairs before printing.',
      },
    ],
  },
  {
    id: 'json-formatter',
    name: 'JSON Formatter',
    shortName: 'JSON',
    category: 'share',
    tagline: 'Format, validate, minify, sort keys & escape JSON.',
    description:
      'Paste raw JSON to pretty-print it cleanly, pinpoint syntax errors immediately, sort keys alphabetically, or minify for production.',
    metaTitle: 'Free JSON Formatter & Validator — Skyraor',
    metaDescription:
      'Beautify, validate, minify, sort keys, and escape JSON strings instantly in your browser with clear error detection.',
    accent: '#0369a1',
    popular: false,
    steps: [
      'Paste your JSON payload or load the sample snippet to test.',
      'Pick indent spacing and click Format, Minify, Sort Keys, or Escape.',
      'Copy the clean result or download it directly as a .json file.',
    ],
    faqs: [
      {
        q: 'Is my API response or config JSON kept private?',
        a: 'Yes. Everything is parsed using native browser JavaScript — nothing is logged or transmitted anywhere.',
      },
      {
        q: 'What does Sort Keys do?',
        a: 'It recursively orders object keys alphabetically, making it much easier to diff two large JSON configs side by side.',
      },
    ],
  },
  {
    id: 'text-tools',
    name: 'Word & Text Tools',
    shortName: 'Text',
    category: 'write',
    tagline: 'Live counters, case converters, line sorting & cleanup.',
    description:
      'Count words, characters, sentences, and reading time while transforming case, removing duplicate lines, slugifying URLs, and cleaning whitespace.',
    metaTitle: 'Free Word Counter & Text Case Converter — Skyraor',
    metaDescription:
      'Count words, characters, and reading time. Convert to Title Case, camelCase, snake_case, slugs, remove duplicate lines, and clean whitespace.',
    accent: '#4d7c0f',
    popular: false,
    steps: [
      'Type or paste any text into the editor.',
      'Check live counts along the top summary strip.',
      'Click any transform button to reformat — hit Undo anytime.',
    ],
    faqs: [
      {
        q: 'How is reading time estimated?',
        a: 'Reading time uses an average adult silent reading speed of 225 words per minute.',
      },
      {
        q: 'Can I clean up copied spreadsheet or email lists?',
        a: 'Yes — combine Trim & Clean, Remove Duplicates, and Sort A–Z to tidy any list in seconds.',
      },
    ],
  },
  {
    id: 'password-uuid',
    name: 'Passwords & UUIDs',
    shortName: 'Security',
    category: 'write',
    tagline: 'Cryptographically secure passwords and bulk UUID v4 generator.',
    description:
      'Generate strong random passwords with entropy estimates or create batches of RFC-compliant UUID v4 identifiers locally.',
    metaTitle: 'Secure Password & Bulk UUID Generator — Skyraor',
    metaDescription:
      'Generate strong cryptographic passwords with entropy strength scores and bulk UUID v4 identifiers privately in your browser.',
    accent: '#334155',
    popular: false,
    steps: [
      'Choose Passwords or UUID v4 Generator.',
      'Set length, character types, or how many items you want to create.',
      'Copy individual entries or copy the entire batch with one click.',
    ],
    faqs: [
      {
        q: 'How random are these passwords?',
        a: 'They use the browser Web Crypto API (crypto.getRandomValues), which is suitable for cryptographic use — never Math.random().',
      },
      {
        q: 'Are generated passwords stored anywhere?',
        a: 'No. They exist only in memory inside your current tab until you copy or clear them.',
      },
    ],
  },
  {
    id: 'color-contrast',
    name: 'Color & Contrast',
    shortName: 'Colors',
    category: 'share',
    tagline: 'HEX/RGB/HSL converter with WCAG AA & AAA contrast checks.',
    description:
      'Convert color formats quickly and test foreground/background readability against official WCAG accessibility thresholds.',
    metaTitle: 'Color Converter & WCAG Contrast Checker — Skyraor',
    metaDescription:
      'Convert HEX, RGB, and HSL colors instantly and verify WCAG AA/AAA text contrast ratios with live preview.',
    accent: '#be123c',
    popular: false,
    steps: [
      'Pick or paste a text color and background color in HEX format.',
      'Check the exact contrast ratio and AA/AAA badges for normal and large text.',
      'Copy HEX, RGB, HSL, or CSS variable snippets with one click.',
    ],
    faqs: [
      {
        q: 'What contrast ratio do I need for body text?',
        a: 'WCAG AA requires at least 4.5:1 for normal text and 3.0:1 for large text (18pt+ or 14pt+ bold).',
      },
      {
        q: 'What does WCAG AAA mean?',
        a: 'AAA is an enhanced readability standard requiring 7.0:1 for normal text and 4.5:1 for large text.',
      },
    ],
  },
  {
    id: 'finance-calculators',
    name: 'EMI, SIP & GST Calculator',
    shortName: 'Calculators',
    category: 'finance',
    tagline: 'Loan EMI, investment SIP returns, and GST / tax split in any currency.',
    description:
      'Estimate monthly loan payments, compound SIP growth, or add/remove GST and tax with instant visual breakdowns in USD, INR, EUR, or GBP.',
    metaTitle: 'Free EMI, SIP & GST Calculator (USD, INR, EUR, GBP) — Skyraor',
    metaDescription:
      'Calculate loan EMI, mutual fund SIP future value, and inclusive/exclusive GST or tax with CGST/SGST splits in multiple currencies.',
    accent: '#0f766e',
    popular: true,
    steps: [
      'Pick your preferred currency in the top bar (defaults to USD $).',
      'Switch between Loan EMI, SIP / Investing, or GST / Tax tabs.',
      'Adjust amounts, interest rates, or tax slabs and copy the clean summary.',
    ],
    faqs: [
      {
        q: 'Can I switch between USD ($) and INR (₹)?',
        a: 'Yes! Use the currency dropdown in the top header anytime — totals update instantly across all calculators, invoices, and Pro pricing.',
      },
      {
        q: 'How is GST split calculated?',
        a: 'For inclusive or exclusive tax calculations, Skyraor automatically shows an equal 50/50 CGST and SGST split alongside the net base and grand total.',
      },
    ],
  },
  {
    id: 'invoice-generator',
    name: 'Invoice Generator',
    shortName: 'Invoices',
    category: 'finance',
    tagline: 'Create clean, watermark-free PDF invoices in USD, INR, EUR or GBP.',
    description:
      'Add line items, taxes, discounts, and payment notes (UPI/bank details) with live preview and instant watermark-free A4 PDF export.',
    metaTitle: 'Free PDF Invoice Generator (No Watermark) — Skyraor',
    metaDescription:
      'Create professional PDF invoices right in your browser with line items, tax, discounts, and multi-currency support. Zero sign-ups or watermarks.',
    accent: '#9a3412',
    popular: true,
    steps: [
      'Enter your business name, client details, invoice number, and date.',
      'Add line items, quantities, prices, tax percentage, or discount.',
      'Click Download PDF Invoice to export a crisp, watermark-free A4 PDF.',
    ],
    faqs: [
      {
        q: 'Does Skyraor add a watermark to my invoice?',
        a: 'Never. Every PDF invoice is clean, unbranded, and generated privately inside your browser.',
      },
      {
        q: 'Can I send invoices in rupees (INR), dollars (USD), euros, or pounds?',
        a: 'Yes — switch your currency from the top header and both the preview and downloaded PDF update automatically.',
      },
    ],
  },
  {
    id: 'resume-builder',
    name: 'ATS Resume Builder',
    shortName: 'Resume',
    category: 'finance',
    tagline: 'Create a clean, watermark-free ATS resume and export to A4 PDF.',
    description:
      'Fill in your summary, experience, education, and skills with live sheet preview — export a crisp, recruiter-friendly PDF resume locally with zero sign-up.',
    metaTitle: 'Free ATS Resume Builder (PDF Download, No Watermark) — Skyraor',
    metaDescription:
      'Build a clean, ATS-friendly resume in minutes and download as a watermark-free A4 PDF privately in your browser.',
    accent: '#0f766e',
    popular: true,
    steps: [
      'Enter your name, target role, contact info, summary, and skills.',
      'Add or edit your work experience and education entries.',
      'Click Download ATS PDF Resume to save a clean, watermark-free PDF.',
    ],
    faqs: [
      {
        q: 'Is this resume layout ATS-friendly?',
        a: 'Yes. It uses a single-column clean text structure with standard headings and selectable PDF text so applicant tracking systems parse it reliably.',
      },
      {
        q: 'Are my personal details uploaded anywhere?',
        a: 'No. Your resume is generated 100% locally in your browser using JavaScript.',
      },
    ],
  },
  {
    id: 'age-date-calculator',
    name: 'Age & Date Calculator',
    shortName: 'Age & Dates',
    category: 'finance',
    tagline: 'Exact age, birthday countdown, working days & date math.',
    description:
      'Calculate exact age in years/months/days, count working days between two dates, or add/subtract days, weeks, months, and years instantly.',
    metaTitle: 'Free Age Calculator, Working Days & Date Difference — Skyraor',
    metaDescription:
      'Calculate exact age, days until next birthday, business days between two dates, and add or subtract days from any date.',
    accent: '#7c2d12',
    popular: false,
    steps: [
      'Choose Age Calculator, Date Difference, or Add / Subtract Days.',
      'Pick your dates using the calendar inputs.',
      'Review exact totals, working days, and next birthday countdown instantly.',
    ],
    faqs: [
      {
        q: 'Does Date Difference count weekdays separately?',
        a: 'Yes. It displays both total calendar days and the Mon–Fri working days vs Sat–Sun weekend split.',
      },
    ],
  },
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    shortName: 'Units',
    category: 'share',
    tagline: 'Convert length, weight, land area (sq ft, acre, bigha), data & temp.',
    description:
      'Instant multi-unit converter for everyday, engineering, property, and file-size measurements — shows all equivalent units at once.',
    metaTitle: 'Free Unit Converter (Length, Weight, Area, Data & Temp) — Skyraor',
    metaDescription:
      'Convert km to miles, kg to lb, sq ft to acre/gaj/bigha, MB to KB, Celsius to Fahrenheit, and more with live conversion tables.',
    accent: '#1d4ed8',
    popular: false,
    steps: [
      'Pick a category (Length, Weight, Area / Land, Data Size, Speed, or Temperature).',
      'Type any number and pick From / To units (or click Swap).',
      'Copy the converted value or check the full equivalents table below.',
    ],
    faqs: [
      {
        q: 'Does Area / Land include Gaj and Bigha?',
        a: 'Yes — alongside sq ft, sq m, acre, and hectare, it supports Square Yard (Gaj) and standard Bigha.',
      },
    ],
  },
  {
    id: 'exam-photo-maker',
    name: 'Exam Photo & Date Maker',
    shortName: 'Exam Photo',
    category: 'media',
    tagline: 'Passport photo (3.5×4.5 cm), signature & Date-on-Photo under 20KB/50KB.',
    description:
      'Resize photos and signatures for SSC, UPSC, JEE, NEET & portal forms, optionally add a clean Name + Date of Photo (DOP) strip, and export under exact KB limits.',
    metaTitle: 'Free Exam Photo Resizer & Date on Photo Maker (20KB/50KB) — Skyraor',
    metaDescription:
      'Create passport size photos with Name and Date on Photo (DOP) strip and compress signatures to 20KB or 50KB locally in your browser.',
    accent: '#0f766e',
    popular: true,
    steps: [
      'Upload your photo or signature from your phone or computer.',
      'Select Passport Photo (3.5×4.5 cm), Signature (4×2 cm), or Square ID.',
      'Optionally enable Name & Date of Photo strip, pick 20KB or 50KB, and download JPG.',
    ],
    faqs: [
      {
        q: 'Which exams require Name and Date on Photo?',
        a: 'Many Indian recruitment and entrance portals (such as SSC, railway, and state exams) ask for a recent photo with the candidate name and date printed at the bottom.',
      },
      {
        q: 'Are my photos uploaded to any server?',
        a: 'Never. Cropping, text stamping, and KB compression run 100% inside your browser.',
      },
    ],
  },
  {
    id: 'cgpa-calculator',
    name: 'CGPA & Marks Calculator',
    shortName: 'CGPA',
    category: 'finance',
    tagline: 'Convert CGPA to %, calculate weighted SGPA, and marks percentage.',
    description:
      'Convert 10-point CGPA to percentage using CBSE (9.5×), 10×, VTU, or Mumbai University formulas, average multiple semester SGPAs, or find marks percentage.',
    metaTitle: 'Free CGPA to Percentage & SGPA Calculator — Skyraor',
    metaDescription:
      'Convert CGPA to percentage (CBSE 9.5x, VTU, Mumbai Univ), calculate weighted overall CGPA from semester SGPAs, and check marks percentage.',
    accent: '#1d4ed8',
    popular: false,
    steps: [
      'Choose CGPA to Percentage, SGPA to CGPA, or Marks Percentage.',
      'Enter your grades or marks and pick your board/university formula.',
      'Copy the clean result with division standing in one click.',
    ],
    faqs: [
      {
        q: 'Which CGPA multiplier does CBSE use?',
        a: 'CBSE uses CGPA × 9.5 as the standard indicative percentage conversion formula.',
      },
    ],
  },
  {
    id: 'typing-speed-test',
    name: 'Typing Speed Test (WPM)',
    shortName: 'Typing Test',
    category: 'write',
    tagline: 'Test your WPM & accuracy with 30s/60s/120s timer and personal best.',
    description:
      'Measure words per minute (WPM) and typing accuracy with instant character highlighting and saved personal best scores — great for exam & office prep.',
    metaTitle: 'Free Online Typing Speed Test (WPM & Accuracy) — Skyraor',
    metaDescription:
      'Check your typing speed in WPM and accuracy percentage with 30-second, 1-minute, and 2-minute practice tests right in your browser.',
    accent: '#4d7c0f',
    popular: false,
    steps: [
      'Pick a timer duration (30s, 60s, or 120s).',
      'Click the typing box and start typing — the timer starts automatically.',
      'Check your live WPM, accuracy percentage, and saved personal best.',
    ],
    faqs: [
      {
        q: 'How is WPM calculated?',
        a: 'Standard net WPM counts every 5 correctly typed characters as 1 word, divided by elapsed minutes.',
      },
    ],
  },
];

export function getToolById(id) {
  return TOOLS.find((t) => t.id === id) || null;
}
