# Paid by Pixels — Production Website

Production React + TypeScript + Vite + Tailwind CSS application for **Paid by Pixels**, preserving the approved brutalist editorial studio design (`paid-by-pixels-studio.html`) with a choreographed **GSAP + ScrollTrigger + Lenis + Three.js** motion system, six studio services (18 packages), six interactive showcases, downloadable A4 sample resume PDFs, and live **Google Forms** checkout pre-fill.

---

## Services & Pricing (6 Services / 18 Packages)

| Service | Starter | Pro | Premium | Google Forms Checkbox |
|---|---:|---:|---:|---|
| Portfolio Building | ₹499 | ₹999 | ₹1,499 | `Portfolio Building` |
| Resume Building | ₹149 | ₹299 | ₹499 | `Resume Building` |
| Website Building | ₹1,499 | ₹2,999 | ₹4,999+ | `Website Building` |
| Advertisements | ₹199 | ₹499 | ₹999+ | `Advertisements` |
| Posters / Banners | ₹99 | ₹249 | ₹499 | `Posters / Banners` |
| n8n Workflow Automation | ₹399 (Quick Flow) | ₹999+ (Smart Flow) | ₹2,499+ (Intelligent Flow) | `Automations` |

> **Scope & third-party costs:** Prices are development estimates. Domain registration, hosting, API credits, AI token costs, printing, ad spend, ongoing maintenance and third-party subscriptions are separate unless explicitly included. Node count alone does not determine complexity; final pricing remains subject to scope confirmation.

---

## Six Interactive Studio Showcases

1. **Made of Ideas (`Portfolio Building`)**: Interactive portfolio concept for fictional Creative Frontend Engineer *Jules Verma*, with Desktop/Mobile preview toggle and switchable Work, Experience, and Contact views.
2. **Solis Botanics (`Advertisements`)**: Product advertising campaign featuring local WebP studio photography across `1:1` Feed Square, `4:5` Portrait Carousel, and `9:16` Story/Reel aspect ratios.
3. **First Impression (`Resume Building`)**: Fictional candidate *Ananya Deshmukh* (`+91 000-000-0000`) with **ATS-Oriented** (single-column) and **Premium Editorial** (two-column) A4 views and downloadable selectable-text A4 PDFs generated via Adobe AFM Helvetica width measurement and multi-page overflow handling (`src/lib/resumePdf.ts`).
4. **Verde Objects (`Website Building`)**: Interactive local lifestyle storefront concept with Desktop/Mobile viewport toggle, collection filtering, product detail view, Brand Story panel, and simulated shopping bag (no real payments or checkout).
5. **After Hours Vol. 01 (`Posters / Banners`)**: Typography-driven A3 event poster (`297 × 420 mm`, `1:1.414` proportion) and `16:9` promotional banner switcher.
6. **Workflow Intelligence (`n8n Workflow Automation`)**: Frontend-only n8n canvas simulation (`Webhook → AI Agent → Switch → Google Sheets / Email`) with GSAP + SVG data pulses, sequential node activation, and live `role="status"` updates (zero external APIs or credentials).

---

## Installation & Production Build

```bash
# 1. Install dependencies
npm install

# 2. Configure Google Forms environment (if not already present)
cp .env.example .env.local

# 3. Run static, unit, and production build checks
npm run typecheck
npm run lint
npm run test:unit
npm run build

# 4. Preview production build & run Playwright E2E suite
npm run test:e2e
```

---

## Google Forms Environment Configuration

Copy `.env.example` to `.env.local` (excluded from Git via `.gitignore`; never store secrets in `VITE_*` variables).

```env
VITE_GOOGLE_FORM_URL=https://docs.google.com/forms/d/e/1FAIpQLSf1C2Vt8oOKsFsHEQmstfQdpnkzy8ZfInUnfzHuC5jnbH9nrw/viewform
VITE_GOOGLE_FORM_ENTRY_SERVICES=391604362
VITE_GOOGLE_FORM_ENTRY_PACKAGES=8439334
VITE_GOOGLE_FORM_ENTRY_ESTIMATE=1053263855
VITE_GOOGLE_FORM_ENTRY_REQUIREMENTS=212864597
VITE_GOOGLE_FORM_ENTRY_REFERENCE=514419625
```

Checkout uses a native `<a target="_blank" rel="noopener noreferrer">` anchor (avoiding unreliable `window.open` null checks under `noopener`), appending repeated `Selected Services` params, numeric-only `Estimated Price`, dedicated `Reference Links` (`entry.514419625`), and keeping all customer PII fields blank.

---

## Cloudflare Pages Deployment Configuration

Recommended Git-connected static deployment settings for Cloudflare Pages Free:

| Setting | Value |
|---|---|
| **Framework preset** | React (Vite) |
| **Production branch** | `main` |
| **Build command** | `npm run build` |
| **Build output directory** | `dist` |
| **Root directory** | Repository root (`/`) |
| **Node.js version** | `22` (also pinned via `.nvmrc`) |

Configure all six `VITE_GOOGLE_FORM_*` environment variables shown above in **Cloudflare Pages → Settings → Environment variables** for Production (and Preview if desired) before triggering a build. Note: `VITE_*` variables are public client configuration baked into the static bundle at build time — never store secrets or private API keys in `VITE_*` variables.

---

## Verification Summary & Browser Limitations

- **TypeScript (`npm run typecheck`)**: `0` errors.
- **ESLint (`npm run lint`)**: `0` errors, `0` warnings.
- **Unit Tests (`npm run test:unit`)**: `16` tests across `src/__tests__/pricing.test.ts` (5), `src/__tests__/googleForms.test.ts` (9), and `src/__tests__/resumePdf.test.ts` (2).
- **Production Build (`npm run build`)**: Compiles TypeScript and outputs static `dist/`.
- **Playwright E2E (`npm run test:e2e`)**: `13` Chromium tests covering preloader, hero animation, CLS, all 6 showcase handoffs, calculator arithmetic, intercepted Google Forms checkout, read-only live responder pre-fill, WebGL init failure + context loss, initial + runtime `prefers-reduced-motion`, and `320px`–`1920px` responsiveness.
- **Browser Compatibility Limitation**: Only Playwright Chromium is installed and verified locally; Firefox and WebKit browser suites have not been executed locally and should be smoke-tested if cross-engine sign-off is required.
