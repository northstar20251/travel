# North Star Travel

Standalone static website for **North Star Travel** — Malaysia holiday packages, tours and airport transfers.

> **AI routing note:** if the user says **`northstars.my`** or **NorthStar Travel**, this is the correct repo
> (`C:\Users\fucha\Desktop\Maryam\NorthStars_Website`, GitHub `northstar20251/travel`). Do **not** use
> the Alyafie repo (`Alyafie_Web_App`) here, do not add Alyafie branding, and do not deploy through Cloudflare.
> Hosting is GitHub Pages + Namecheap DNS.

## Live site

- Canonical domain: https://northstars.my
- Alias: https://tour.northstars.my (same site)
- Default language: **Arabic** — visiting `northstars.my` always redirects to `/ar/` (any previously saved language preference is ignored at the root; visitors can still switch language inside the site).
- Public email address shown across the site: `travel@northstars.my` (the Gmail address remains only as an internal Brevo BCC / sender fallback)

## Structure

- `index.html` – language chooser / landing
- `en/`, `ar/`, `ms/` – localized static pages
- `assets/` – compiled + minified Tailwind CSS, fonts, transparent PNG logo (`logo.png`), social share image (`og-image.jpg`), switcher script and images (`search-*.json` indexes)
- `src/` – source styles, generators and dictionaries for the static pages
  - `src/content.mjs` – packages, short trips, contact details, consultation Stripe link
  - `src/currency.mjs` – fixed exchange rates (1 MYR = 0.85 SAR); SAR is the default display, RM shown in brackets; the visitor can switch currency (SAR, AED, KWD, QAR, BHD, OMR, JOD, EGP, USD, EUR, GBP, RM) from the header — rates are written to `assets/currency.js` at build time
  - `src/travel-data.mjs` – destinations, cities, attractions, hotels, restaurants, malls, weather, offers, services, tips, reviews, FAQ
  - `src/build.mjs` – builds every page into `en/`, `ar/`, `ms/`, plus `sitemap.xml`, `robots.txt` and the search indexes
- `404.html` – not-found page (GitHub Pages)
- `AUDIT.md` – responsive, accessibility, SEO and interaction audit report

## Responsive navigation and accessibility

- From 1024 px (`lg`) upwards the header uses two clean layers: a softly tinted 64 px top utility bar (`bg-slate-50/80`) with the brand, search, language, currency and **Book now**, plus a 44 px deep-indigo (`bg-indigo-950`) navigation strip beneath it with Home, Destinations, Packages, Services, Travel tips, Testimonials, About, Travel consultation and Contact. Links use light text with soft white hover pills and an orange active pill.
- Destinations opens a rich three-column mega-menu with destination thumbnails (photos for Malaysia and Singapore, gradient flag tiles for other destinations) and an "All destinations" action.
- Below 1024 px the header collapses to one compact row; the menu panel contains all page links plus language, currency and booking controls.
- The homepage section switcher (Overview, Gallery, Packages, etc.) sits in a soft sky-blue frosted glass pill bar (`bg-sky-100/80` with a crisp `border-2 border-sky-300` edge and `backdrop-blur-md`), visually distinct from the dark main navigation strip, and the hero uses a soft multi-colour gradient mesh with a faint grid. Inactive tabs hover to `bg-sky-200/60` so the active orange pill stays in contrast.
- The language switcher uses clear labels everywhere: **English**, **العربية**, **Malay**. English is a crisp white pill with `#B22234` red text and a 1.5px `#B22234` border plus an inline SVG US flag (6.62:1 contrast on white; renders sharp everywhere without OS emoji fonts).
- Body copy and form controls use at least 16 px text on mobile to avoid automatic zoom in iOS Safari.
- Pages include a skip-to-content link, keyboard-operable menus and tabs, visible focus rings, WCAG AA colour contrast and labelled landmark regions.
- The floating WhatsApp button collapses to an icon-only button on phones and expands to a labelled pill from 640 px.
- Device compatibility: the search button, mobile menu trigger and language switcher buttons are at least 44 × 44 px touch targets; interactive controls use `touch-action: manipulation` (no 300 ms tap delay on older mobile browsers); the default mobile tap highlight is removed; horizontal scrollers (hero tabs, weather tables) use `overflow-x-auto` with a `.scroll-hint` gradient mask; `viewport-fit=cover` and safe-area insets keep the floating button clear of iPhone home indicators.
- Inputs are localised and validated before opening WhatsApp, consultation checkout or the quote lookup.

## Package enquiry flow

- "Ask about this package" and "Ask about this offer" buttons open the localized booking form with the chosen package and destination pre-selected (`/booking/?package=…&destination=…#booking-form`).
- The booking form confirms the selected package at the top of the form, then builds one WhatsApp message containing the package plus email, name (full or short), preferred travel date, total travellers (including the customer), number of travel-plan days, international airfare preference, phone, country, destination and notes.
- Only the **email address** is required. Everything else is optional, but name, preferred date, total travellers and number of days are highlighted as the details our team needs most.
- The form asks whether international airfare is already arranged by the customer or should be prepared by North Star. International airfare is **not included** in package prices; when requested it is quoted separately because fares vary by season (Eid, Christmas, New Year, etc.).
- The booking form now shows `travel@northstars.my` beside an **Or email us** label and includes a **Copy email** button. A **Copy details** button copies the completed form summary so customers can paste it into a manual email.
- The contact form also has a **Copy details** button for manual sending.
- Staff therefore receive the basic enquiry details together with the package name in the first WhatsApp message.

## Pages (per locale)

- `/{locale}/` – home (Malaysia-focused hero tabs, packages, quick escapes, services, tips, reviews, how to book; a compact "All destinations" link opens the full destinations page)
- `/{locale}/destinations/` – all destinations
- `/{locale}/destinations/{country}/` – overview, plus `cities/`, `attractions/`, `hotels/`, `restaurants/`, `malls/`, `weather/`, `offers/`
- `/{locale}/packages/`, `services/`, `about/`
- `/{locale}/tips/` and `/{locale}/tips/{slug}/`
- `/{locale}/testimonials/`, `booking/`, `contact/`, `search/`, `privacy/`, `terms/`
- `/{locale}/consultation/` – Travel Consultation (RM 10) form → Stripe Payment Link (`buy.stripe.com/28EaEZ66Jas5ekwfmMcjS0N`, NORTH STAR SERVICES account) → `/{locale}/consultation/success/`
  - Stripe product: `prod_VtIkbDZeklh0fv` · price: `price_1UrW9ORGnsR6KcrLGwq2aNer` (MYR 10, one-time)
  - Stripe collects "Total people", "Tentative travel date", "Tentative budget" as custom fields; after payment the success page offers a WhatsApp follow-up with the saved form details.
- `/{locale}/pay/` – custom-quote lookup: visitor enters email + booking code; the browser hashes them (SHA-256) and matches against `data/quotes.json`, then shows the quote and a **Pay now** link to the quote's Stripe Payment Link (`?prefilled_email=`).

## Custom quotes

1. Create a Stripe Payment Link for the quoted amount in the Stripe dashboard (NORTH STAR SERVICES account).
2. Add the quote to `data/quotes.json` (only a hash is stored — raw emails/codes never enter the repo):

   ```powershell
   node scripts/add-quote.mjs --email customer@example.com --title "Malaysia 7 days — private tour" --amount "RM 7,900.00" --url "https://buy.stripe.com/..." --notes "Includes hotels, driver" --expires 2027-01-31T23:59:59Z
   ```

   `--code` is optional (auto-generates `NS-` + 6 characters). The script prints the ready-to-send Brevo email subject/body.
   Quotes expire after **30 days** by default; pass `--expires` to override. The `/pay/` lookup refuses expired quotes, so the customer email and the website stay in sync.
   Add `--send` to email it through Brevo (requires `BREVO_API_KEY` env var or a git-ignored `brevo.key` file — never commit the key).
3. Brevo copies (BCC) go to: `northstar20251@gmail.com`, `yusof@northstars.my`, `maryam@northstars.my`, `travel@northstars.my` (see `scripts/brevo.mjs`).

Build: `npm install` then `npm run build`. The build writes every localised page, sitemap, robots file and search index, then minifies `assets/site.css` with Lightning CSS and stamps static asset URLs with a content hash.

This repository is independent of Alyafie Group and hosted separately from the Alyafie website repository. Local maintenance folder: `C:\Users\fucha\Desktop\Maryam\NorthStars_Website` (GitHub Pages + Namecheap DNS; not managed through Cloudflare).
