# North Star Travel — Full System Audit

**Audit date:** 1 January 2027 · **Device pass:** 2 January 2027  
**Scope:** `https://northstars.my` and the local static build in `en/`, `ar/` and `ms/`  
**Stack:** static HTML/CSS/JS built with `src/build.mjs`, hosted on GitHub Pages (Namecheap DNS)

---

## 1. Issues found and fixed

### Responsive layout

- The header used `flex-wrap` on a single nav row. At 800–1440 px the "Book now" button dropped to a second row; on phones the header became 3–4 rows tall (151–191 px).
- On 320–390 px the mobile menu opened off-screen to the left (`left: -160px`), cutting off menu items.
- The `Book now` button was showing on mobile because `inline-flex` overrode the `hidden` utility, pushing the header wider than the viewport.
- Mobile viewports at 320–390 px expanded to 354–443 px because the header controls were too wide. Fixed so `documentWidth === viewportWidth` at every tested width.
- The WhatsApp floating button covered primary action buttons on phones. It is now an icon-only 48 px button below 640 px and a full labelled pill from 640 px.
- Footer bottom bar now reserves space so the floating button never hides the "Back to top" link.

### Header design

- From 1024 px upward the header uses two layers: a softly tinted `slate-50/80` 64 px top utility bar (brand, search, language, currency, Book now) and a deep-indigo `bg-indigo-950` 44 px navigation strip beneath it (Home, Destinations, Packages, Services, Travel tips, Testimonials, About, Travel consultation, Contact) with light links, soft white hover pills and an orange active pill.
- Destinations opens a rich three-column mega-menu with destination thumbnails and an All destinations action.
- The homepage hero uses a multi-colour gradient mesh with a faint grid overlay, and its section switcher sits in a soft sky-blue frosted glass pill bar (`bg-sky-100/80` with a `border-2 border-sky-300` edge and `backdrop-blur-md`), visually distinct from the main navigation strip. Inactive tabs hover to `bg-sky-200/60 hover:text-sky-900` so the active orange pill keeps contrast.
- The landing page is Malaysia-focused: the full other-destinations card grid and the hero Destinations tab were removed and replaced with a compact "All destinations" band that links to `/{locale}/destinations/`, where every country is listed.
- Below 1024 px the header stays a single 64 px row, with the compact menu containing all page links, language switcher, currency switcher and booking button.
- The language switcher uses clear labels (`English`, `العربية`, `Malay`) instead of ambiguous `EN`/`BM` abbreviations. English is displayed as a crisp white pill with `#B22234` red text, a 1.5px `#B22234` border and an inline SVG US flag (6.62:1 contrast on white; sharp on every screen without OS emoji fonts), and navigation links have padded hit areas to keep targets accessible at all widths.
- Arabic is the default language: `northstars.my` always redirects to `/ar/`, regardless of any saved language preference; canonical and `x-default` annotations also point to the Arabic site.
- The destinations dropdown and mobile menu stay inside the viewport and scroll internally on short screens.

### Forms and mobile input behaviour

- Form fields used `text-sm` (14 px), which triggers automatic zoom in iOS Safari. All form controls now use 16 px text on mobile.
- Form controls are pure white with soft `slate-400` 1px borders, dark `slate-900` entered text and `slate-500` placeholders; on focus they switch to a `blue-600` border with a soft `blue-600/20` ring.
- Every form panel keeps the solid `#BFDBFE` blue fill with a refined 1px `sky-300` border, 8px radius and 20px padding. On booking, the notices are designed as headline blocks: "Selected package" uses a dark indigo card with an orange accent, the package name in display type and a supporting line, while "Only your email is required" uses a white card with an orange start-side accent, mail icon, bold headline and helper text. Helper text directly on the blue panel uses deep `slate-800` for clear reading.
- Currency selectors are now 16 px on phones/tablets and have a larger hit area.
- Consultation and custom-quote forms use `novalidate` so localised inline error messages are shown instead of browser-language bubbles.
- Currency changes now sync both the desktop and mobile selectors.
- Floating WhatsApp button has an explicit accessible name when its text is hidden on mobile.
- "Ask about this package" buttons now open the booking form with the package and destination pre-selected instead of jumping straight to an empty WhatsApp chat. The submitted form sends the package and all basic enquiry details together in one WhatsApp message.
- On the booking form only the email address is required. Name (full or short), preferred travel date, total travellers (including the customer), number of travel-plan days, international airfare preference, phone, country, destination/package and notes are optional; the four most useful enquiry details are highlighted at the top of the form.
- International airfare is not included in package prices. The form asks whether the customer has already arranged flights or wants North Star to arrange them, with a short note that airfare is quoted separately and varies by season (Eid, Christmas, New Year, etc.).
- Booking and contact forms include a **Copy details** button that copies the same message sent to WhatsApp, so customers can paste the summary into an email. The booking form displays `travel@northstars.my` with a **Copy email** button and accessible "Copied!" feedback.

### Accessibility

- Added a localised skip-to-content link on all pages.
- Fixed heading order on destination, services, tips and all country sub-pages.
- Fixed contrast failures: orange badges switched to a darker accessible token; consultation price suffixes now use a light colour on dark backgrounds.
- Added keyboard focus access (`tabindex="0"` + landmark names) to horizontally scrollable weather tables.
- Mobile header controls increased to 44 px (`h-11`); the language switcher buttons now enforce `min-h-[2.75rem] min-w-[2.75rem]` (44 × 44 px) touch targets.
- Escape closes dropdowns and returns focus to the menu trigger when focus was inside the panel.
- "Read more" links now include the article title, giving every link a unique descriptive name.
- Replaced repeated generic icons with labelled controls.

### Device compatibility (PC, laptop, phone, tablet)

- Verified `/en/`, `/ar/` and `/ms/` at 320–1536 px with `viewport-fit=cover`, `-webkit-text-size-adjust: 100%` and 16 px form text (no iOS focus zoom).
- The search button and mobile menu trigger are now 44 × 44 px (`h-11 w-11` / `h-11`), meeting WCAG 2.5.5 / Apple HIG touch-target guidance.
- Added `touch-action: manipulation` to links, buttons, inputs, labels and summary elements to remove the 300 ms tap delay on older mobile browsers.
- Added a global `-webkit-tap-highlight-color: transparent` reset so taps no longer flash the default highlight.
- Added a `.scroll-hint` utility (RTL-aware) for horizontal scrollers such as the hero tab bar.
- Floating WhatsApp button keeps `env(safe-area-inset-bottom)` clearance for iPhone home-indicator devices.

### SEO and sharing

- Added unique meta descriptions for all country sub-pages (previously 12 pages shared each generic description).
- Added `og:image`, Twitter card tags and a new 1200×630 social image at `assets/og-image.jpg`.
- Fixed unresolved `{price}` placeholder in the consultation page meta description and Product JSON-LD.
- Added a meta description to the root language gate page.

### Quote system

- `scripts/add-quote.mjs` sent emails saying quotes were valid for 30 days, but quotes without `--expires` never expired on `/pay/`.
- Quotes now receive a 30-day `expires_at` by default; explicit `--expires` still overrides it.

### Branding

- Removed the white square background from `assets/logo.png`, producing a transparent RGBA PNG while preserving the white wave details inside the blue globe. Header, hero and menu logo placements now blend into their backgrounds.

### Performance

- `assets/site.css` is minified with Lightning CSS during the build (54.7 KB → 44.4 KB), reducing both file size and unused-byte warnings.
- Asset URLs remain content-hash versioned.

---

## 2. Verification results

### Page and viewport coverage

| Check | Pages / combinations | Result |
|---|---|---|
| Static HTML checks (titles, meta, canonicals, links, asset paths, duplicate IDs, image alt/dimensions, form labels) | 350 HTML files | Pass |
| Full render scan at 390×844 and 1440×900 | 696 page/viewport combinations | 0 overflow, 0 JS errors, 0 broken links/assets |
| Full render scan at 320×568, 768×1024, 1024×768, 1280×800 | 1,392 page/viewport combinations | 0 overflow, 0 JS errors, 0 broken links/assets |
| Extra device checks (280, 568 landscape, 667, 844, 932, 1180, 1366, 1536) | 30 checks across EN/MS/AR | Pass |

### Accessibility

| Check | Result |
|---|---|
| Axe-core (WCAG 2.0/2.1/2.2 A/AA + best practices) across all pages at 390 and 1440 px | 690 checks — 0 violations |
| Axe-core re-check of 22 page templates at 320, 390 and 1440 px | 0 violations |

### Interaction tests — 23/23 + 8/8 package-flow checks passed

- Package CTAs open the booking form with package + destination pre-selected and scroll to the form.
- The booking form requires only email; name, date, total travellers, travel-plan days and airfare preference are optional.
- WhatsApp message includes the selected package, all entered fields and the airfare choice.
- Arabic package CTAs pre-select the localised package and destination correctly.
- Currency default (SAR + RM), switching, selector sync, persistence after reload.
- Mobile menu open, outside-click close, Escape close.
- Hero tab mouse and keyboard switching, panel visibility, URL hash update.
- No horizontal page overflow after tab/currency changes.
- Language switcher keeps route, query string and hash.
- Site search initial query, empty state, query-string update.
- Booking and contact forms: empty submit is blocked where required; valid submit opens `wa.me` with the correct details.
- Consultation form redirects to the live Stripe link; success page shows saved details and generates the WhatsApp follow-up link.
- Quote lookup shows localised validation and no-match errors.
- Root language gate redirects to the saved locale.
- Desktop destinations dropdown opens and closes with Escape.

### Lighthouse — local production build, `/en/`

| Category | Mobile | Desktop |
|---|---:|---:|
| Performance | 90 | 100 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |

Mobile metrics: LCP 2.2 s, CLS 0, TBT 310 ms.

---

## 3. Notes / optional follow-ups

- `assets/app.js` is still unminified (Lighthouse estimates ~7 KiB savings). It does not block anything.
- `assets/gallery/*.webp` (six destination images, ~2 MB total) are present but not referenced by any page yet.
- Changes were verified against the local build; deploy by pushing the built files to GitHub Pages.
