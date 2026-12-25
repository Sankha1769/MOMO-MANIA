# Momo Mania — Hand-Folded Momos & House Chutney

A static, art-directed restaurant brand showcase and interactive digital menu book built with **HTML5**, **CSS3**, **vanilla JavaScript**, and locally hosted photography and typography. Zero frameworks, zero external CDNs, and no ordering, cart, or payment functionality.

![Momo Mania Desktop Hero](docs/screenshots/desktop-hero.webp)

> **Concept Disclosure:** Momo Mania is a fictional portfolio showcase. All food photography, dish names, INR prices (`₹80`–`₹210`), and serving quantities (`6 pieces`) reflect illustrative demo data, and no live dining room, address, phone line, or ordering channel exists.

---

## Project Overview

Momo Mania explores how a contemporary independent Himalayan restaurant can present its craft, dishes, and menu without falling into generic SaaS templates or cramped e-commerce grids.

- **For first-time visitors:** Clear visual appetite appeal, fast browsing across mobile and desktop, readable dietary markers (`Veg` / `Non-veg`), and a tactile menu book covering all **67** entries (`9` classics, `56` fusion concepts across `7` chapters, and `2` hero showcase preparations).
- **For restaurant owners & portfolio reviewers:** Cohesive brand identity, zero-dependency static architecture driven by a single centralized JSON source (`data/menu.json` loaded via `js/menu-service.js`), disciplined accessibility, and measurable rendering stability.

---

## Design Philosophy

- **60–30–10 Colour System:**
  - **60% Primary:** Warm parchment (`#F3E8D5`, `#EBDCC3`) and natural honey oak (`Assets/11_Textures/honey-oak.webp` under a restrained cream veil across both the `#menu` and `#visit` bands for high readability).
  - **30% Secondary:** Espresso brown (`#241611`, deep `#170E0A`) and hand-oiled dark walnut (`Assets/11_Textures/dark-walnut.webp` tabletops plus subtle walnut-textured secondary buttons).
  - **10% Accent:** Terracotta red (`#8B3025`) for the primary hero action and pricing, and antique gold (`#C6A46B`) used sparingly for button borders and `1px` hairlines.
- **Single-Heading Hero Continuity & Crest Presence:** The compact Momo Mania crest emblem (`logo-mark-cream.svg`) stays gently visible in the header throughout `#hero` and crossfades smoothly into the full horizontal wordmark once scrolled past `#hero`, so the brand never disappears and `"Momo Mania"` is never duplicated. At the hero finale, the headline clears the sticky `72px` header cleanly (`titleTop: 107px`).
- **Local Editorial Typography:** Bundled `Eczar` (400, 700) for display headings and `DM Sans` (400, 700) for navigation, body copy, and `tabular-nums` pricing.
- **Selective Golden Ratio (`1:1.618`):** Modular spacing scale and editorial splits across Signature plates, House chutney, Storytelling, and Visit & enquiries, while preserving native `4:3` and `3:2` photographic ratios where dish cropping matters.
- **Restraint over decoration:** Ornamental rules are limited to two intentional moments (the hero crown and footer colophon); no glassmorphism, generic neon gradients, fake testimonials, or badge clutter.

---

## Magnetic Liquid-Sauce Button System

Selective call-to-action buttons (`css/sauce-buttons.css`, `js/sauce-interactions.js`) behave like real thick restaurant sauces while keeping the native OS cursor, semantic HTML links/buttons, keyboard focus, and instant click navigation untouched:

- **Red Chutney (`sauce-button--red`):** Hero primary `Explore Menu`, `Explore Full Menu`, and `#visit` `View Menu Book` — medium-high viscosity with roasted chilli flakes, toasted seeds, and subtle warm chilli-oil highlights.
- **Green Chutney (`sauce-button--green`):** Vegetarian chapter `View All Veg Momos` — medium viscosity, earthy coriander-green tone with subtle herb-paste organic contour.
- **Mayonnaise (`sauce-button--mayo`):** Hero secondary `View Menu Book` (paired beside Red Chutney for high visual contrast on dark walnut), `View full menu`, `Open Menu Book`, `Browse all chapters`, `View All Chicken Momos`, and `Explore All Specialities` — highest viscosity, velvety ivory folds, slow controlled retraction.

![Momo Mania magnetic liquid-sauce interaction recording](docs/screenshots/sauce-liquid-interaction.gif)

<table>
  <tr>
    <th colspan="3">All Three Variants at Rest</th>
  </tr>
  <tr>
    <td colspan="3"><img src="docs/screenshots/sauce-variants-rest.webp" alt="Red chutney, mayonnaise, and green chutney sauce buttons at rest" width="100%"></td>
  </tr>
  <tr>
    <th width="34%">Red Chutney Stretch</th>
    <th width="33%">Mayonnaise Stretch</th>
    <th width="33%">Green Chutney Stretch</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/sauce-stretch-red.webp" alt="Red chutney button stretching toward pointer" width="100%"></td>
    <td><img src="docs/screenshots/sauce-stretch-mayo.webp" alt="Mayonnaise button stretching toward pointer" width="100%"></td>
    <td><img src="docs/screenshots/sauce-stretch-green.webp" alt="Green chutney button stretching toward pointer" width="100%"></td>
  </tr>
</table>

**Technical details:**
- Uses a `52`-vertex closed quadratic Bézier spring mesh on a `devicePixelRatio`-scaled 2D `<canvas>` (`pointer-events: none`) with neighbor Laplacian surface-tension coupling and neighbor-button clamping so stretched tendrils never cross into adjacent controls.
- Clips the standalone macro WebP sauce textures (`Assets/12_Sauces/*.webp`, `137 KB` total at `640×360`) inside the live deforming liquid path with zero hard rubber bevels or pen outlines while keeping `.sauce-button__label` completely stationary above it.
- Runs **one shared `requestAnimationFrame` loop** that stops automatically when every button settles (`energy < 0.025`), pauses when `document.hidden`, activates only on `(hover: hover) and (pointer: fine)`, and falls back cleanly to static textured buttons under touch devices and `prefers-reduced-motion: reduce`.
- *Motion profile:* Mayonnaise (`viscosity: 0.68`, slow smooth creamy tendril), Green Chutney (`0.36`, subtle organic herb contour), Red Chutney (`0.50`, warm oil sheen & elastic meniscus with pinched neck).

---

## Desktop & Mobile Showcase

### Hero & Navigation

<table>
  <tr>
    <th width="72%">Desktop (1440 &times; 900)</th>
    <th width="28%">Mobile (390 &times; 844)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/desktop-hero.webp" alt="Momo Mania desktop hero" width="100%"></td>
    <td><img src="docs/screenshots/mobile-hero.webp" alt="Momo Mania mobile hero" width="100%"></td>
  </tr>
</table>

### Scroll-Driven Three-Dish Hero Animation (2.5D)

A seamless scroll-linked choreography transitions from the opening photograph onto a dark walnut tabletop, lifts the woven bamboo lid to reveal rising steam, and glides the pan-fried gravy platter (left) and jhol momo bowl (right) outward from behind the central steamer—fully reversible when scrolling upward. *(Honestly implemented using layered **2.5D** CSS perspective transforms over transparent photographic cutouts, not a WebGL 3D mesh.)*

<table>
  <tr>
    <th width="72%">Desktop Finale (1440 &times; 900)</th>
    <th width="28%">Mobile Finale (390 &times; 844)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/desktop-hero-animation.webp" alt="Momo Mania desktop three-dish hero finale" width="100%"></td>
    <td><img src="docs/screenshots/mobile-hero-animation.webp" alt="Momo Mania mobile three-dish hero finale" width="100%"></td>
  </tr>
</table>

### Classic Rows & Responsive Food Marquees

On desktop (`>= 1200px`), where all **3** unique classic dishes in **Veg**, **Chicken**, and **Specials** fit comfortably side by side, each chapter displays as a crisp static 3-column editorial row (**zero duplicate cards**, **zero clipped prices**, subtle varied dish-specific garnish overlays omitted on `Tandoori chicken` and `Chocolate momo`). On narrower tablet and mobile viewports (`< 1200px`), alternating seamless infinite marquees glide smoothly with pointer/touch dragging, keyboard arrow nudging, hover/focus pause, and focus-revealed accessible Pause/Play controls (`aria-hidden="true"` clones).

<table>
  <tr>
    <th width="72%">Desktop Marquee (1440 &times; 900)</th>
    <th width="28%">Mobile Marquee (390 &times; 844)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/desktop-menu-marquee.webp" alt="Momo Mania desktop food marquee" width="100%"></td>
    <td><img src="docs/screenshots/mobile-menu-marquee.webp" alt="Momo Mania mobile food marquee" width="100%"></td>
  </tr>
</table>

### Discover by Style — Editorial Category Grid

A concise `3 + 4` photographic grid previews all seven new fusion chapters without overcrowding the homepage, linking straight into each chapter of the digital menu book via `menu.html?chapter=<id>`.

<table>
  <tr>
    <th width="72%">Desktop (1440 &times; 900)</th>
    <th width="28%">Mobile (390 &times; 844)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/desktop-menu-categories.webp" alt="Momo Mania Discover by style desktop grid" width="100%"></td>
    <td><img src="docs/screenshots/mobile-menu-categories.webp" alt="Momo Mania Discover by style mobile view" width="100%"></td>
  </tr>
</table>

---

## Digital Menu Book Showcase

The flagship feature (`menu.html`) is a **40-leaf physical digital menu book** powered by locally bundled **[StPageFlip 2.0.7](js/vendor/page-flip.browser.js)** (`44 KB`, MIT license) resting on a dark walnut tabletop:

- **Leather-bound hard covers** (centered when closed, gliding open smoothly onto the spread) with stacked paper thickness edges and dynamic fold/spine shadows.
- **Real curved page-turn physics**: corner click/drag flipping, touch swiping, reversible mid-drag motion, and keyboard navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
- **Deep links, session state & discovery**: Supports both `?chapter=<id>` and `#<id>` URLs, remembers the last viewed page in `sessionStorage` across visits when no explicit chapter is supplied, auto-scrolls active chapter tabs, preloads spread-local images (`current ±2` leaves), isolates the dish lightbox from accidental flips, and offers a non-animated **List view** (`67` total entries, enabled automatically under `prefers-reduced-motion: reduce`) with instant client-side **search, category, dietary, and price filtering**.

<table>
  <tr>
    <th width="50%">Closed Leather Cover (Desktop)</th>
    <th width="50%">Open Spread — Pahari Momos (Desktop)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/desktop-menu-book-cover.webp" alt="Momo Mania leather menu book cover" width="100%"></td>
    <td><img src="docs/screenshots/desktop-menu-book-open.webp" alt="Momo Mania open Pahari Momos spread" width="100%"></td>
  </tr>
</table>

<table>
  <tr>
    <th width="34%">Tablet Portrait (768 &times; 1024)</th>
    <th width="33%">Mobile Book (390 &times; 844)</th>
    <th width="33%">Accessible List View (390 &times; 844)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/tablet-menu-book.webp" alt="Momo Mania tablet menu book" width="100%"></td>
    <td><img src="docs/screenshots/mobile-menu-book.webp" alt="Momo Mania mobile menu book" width="100%"></td>
    <td><img src="docs/screenshots/mobile-menu-list-view.webp" alt="Momo Mania accessible linear list view" width="100%"></td>
  </tr>
</table>

<table>
  <tr>
    <th width="50%">Desktop List View — Search &amp; Filters (1440 &times; 900)</th>
    <th width="26%">Mobile List View (390 &times; 844)</th>
    <th width="24%">Narrow 320px Menu (320 &times; 640)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/desktop-list-view.webp" alt="Momo Mania desktop list view with search and filters" width="100%"></td>
    <td><img src="docs/screenshots/mobile-menu-list-view.webp" alt="Momo Mania accessible mobile list view with filters" width="100%"></td>
    <td><img src="docs/screenshots/mobile-320-menu.webp" alt="Momo Mania 320px auto list view menu" width="100%"></td>
  </tr>
</table>

---

## Signature Plates, Poem, Story & Gallery

<table>
  <tr>
    <th width="50%">Signature Plates</th>
    <th width="50%">Original Poem &amp; House Chutney</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/desktop-signature-dishes.webp" alt="Momo Mania signature plates" width="100%"></td>
    <td><img src="docs/screenshots/desktop-poem.webp" alt="Momo Mania original poem and house chutney" width="100%"></td>
  </tr>
  <tr>
    <th width="50%">Hand-Folding Story</th>
    <th width="50%">Editorial Kitchen Gallery</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/desktop-story.webp" alt="Momo Mania hand-folding story" width="100%"></td>
    <td><img src="docs/screenshots/desktop-gallery.webp" alt="Momo Mania editorial gallery" width="100%"></td>
  </tr>
</table>

### Mobile Navigation, Gallery & Closing Section

<table>
  <tr>
    <th width="33%">Mobile Navigation Drawer</th>
    <th width="33%">Mobile Gallery</th>
    <th width="34%">Tablet Hero (768 &times; 1024)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/mobile-navigation.webp" alt="Momo Mania mobile drawer" width="100%"></td>
    <td><img src="docs/screenshots/mobile-gallery.webp" alt="Momo Mania mobile gallery" width="100%"></td>
    <td><img src="docs/screenshots/tablet-hero.webp" alt="Momo Mania tablet hero" width="100%"></td>
  </tr>
</table>

### Visit & Footer

<table>
  <tr>
    <th width="72%">Desktop Visit &amp; Footer (1440 &times; 900)</th>
    <th width="28%">Mobile Footer (390 &times; 844)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/desktop-footer.webp" alt="Momo Mania desktop Visit and Footer" width="100%"></td>
    <td><img src="docs/screenshots/mobile-footer.webp" alt="Momo Mania mobile Footer" width="100%"></td>
  </tr>
</table>

### Full-Page Comparisons

<details>
<summary><strong>Expand full-page desktop &amp; mobile captures</strong></summary>

<table>
  <tr>
    <th width="70%">Desktop Full Page (1440px reduced-motion layout)</th>
    <th width="30%">Mobile Full Page (390px reduced-motion layout)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/desktop-full-page.webp" alt="Momo Mania full desktop page" width="100%"></td>
    <td><img src="docs/screenshots/mobile-full-page.webp" alt="Momo Mania full mobile page" width="100%"></td>
  </tr>
</table>

</details>

---

## Restaurant Menu Categories (`67` Total Entries · `67` Unique Photographs)

| Group | Chapter | Dishes | Pricing Status |
|---|---|---:|---|
| Classics | Veg (`veg-steamed`, `paneer-steamed`, `veg-fried`) | 3 | Illustrative demo (`₹80`–`₹110`, 6 pcs) |
| Classics | Chicken (`chicken-steamed`, `chicken-fried`, `tandoori-chicken`) | 3 | Illustrative demo (`₹120`–`₹170`, 6 pcs) |
| Classics | Specials (`chilli-paneer`, `cheese-corn`, `chocolate`) | 3 | Illustrative demo (`₹120`–`₹150`, 6 pcs) |
| Fusion | **Pahari Momos** | 8 | Illustrative demo (`₹130`–`₹170`, 6 pcs) |
| Fusion | **Chinese-style Momos** | 8 | Illustrative demo (`₹120`–`₹180`, 6 pcs) |
| Fusion | **Chilli Momos** | 8 | Illustrative demo (`₹140`–`₹190`, 6 pcs) |
| Fusion | **Maggi-style Noodle Momos** | 8 | Illustrative demo (`₹130`–`₹170`, 6 pcs) |
| Fusion | **Gravy Momos** | 8 | Illustrative demo (`₹150`–`₹190`, 6 pcs) |
| Fusion | **Tandoori Momos** | 8 | Illustrative demo (`₹150`–`₹200`, 6 pcs) |
| Fusion | **Gandhoraj Momos** | 8 | Illustrative demo (`₹150`–`₹210`, 6 pcs) |
| Hero Showcase | Pan-fried momos (with gravy, Non-veg) & Jhol momos (Veg) | 2 | Illustrative demo (`₹160`–`₹170`, 6 pcs) |

---

## Technology Stack

- **HTML5** (semantic landmarks, dialogs, accessible navigation)
- **CSS3** (custom design tokens, fluid `clamp()` typography, CSS Grid, sticky layering, `prefers-reduced-motion`)
- **Vanilla JavaScript** (`requestAnimationFrame` scroll choreography and seamless marquee tickers, centralized `data/menu.json` loaded via `js/menu-service.js` with safe DOM text rendering and in-memory caching)
- **StPageFlip 2.0.7** (locally bundled MIT-licensed curved page-turn engine, `44 KB`)
- **WebP imagery & locally bundled WOFF2 fonts** (`Eczar` & `DM Sans` under SIL OFL — converted from `624 KB` TTF to `200 KB` WOFF2, saving `67.9%`)

---

## Centralized JSON Menu Architecture & Editing Guide

Every dish, category, signature plate, gallery caption, contact pillar, and garnish overlay lives in **`data/menu.json`** as the single source of truth. **`js/menu-service.js`** fetches, validates (unique IDs, valid category references, numeric/`null` prices, `veg`/`non-veg`/`null` diet tags), caches it in memory, and renders both `index.html` and `menu.html` using safe DOM APIs (`textContent` / `createElement`, never unsanitized `innerHTML`).

### Editing `data/menu.json`

Each dish entry in the `"dishes"` array supports:

```json
{
  "id": "pahari-herb-chicken",
  "name": "Pahari Herb Chicken Momo",
  "category": "Pahari Momos",
  "categoryId": "pahari",
  "group": "fusion",
  "description": "Hand-pleated chicken momos with mountain-style herbs and roasted tomato dip.",
  "price": null,
  "quantity": null,
  "diet": "non-veg",
  "image": "Assets/10_Menu_Extended/pahari/pahari-herb-chicken.webp",
  "alt": "Hand-pleated Pahari herb chicken momos on dark slate with roasted tomato dip",
  "width": 504,
  "height": 378,
  "alternateImages": [],
  "garnishOverlay": null,
  "featured": false,
  "displayOrder": 1,
  "available": true
}
```

- **Updating a price:** Set `"price"` to a number (e.g., `120`) to display `₹120` automatically on both the homepage and menu book, or `null` to leave it unconfirmed.
- **Updating copy or photography:** Edit `"name"`, `"description"`, `"image"`, or `"alt"` once in `data/menu.json`; use relative paths so static hosts and GitHub Pages work out of the box.
- **Adding a dish:** Append a new object with a unique `"id"`, a matching `"categoryId"` from `"categories"`, and a unique image file under `Assets/`. (Reload over HTTP so `fetch()` reads the updated JSON.)

---

## Project Structure

```text
MOMO MANIA/
├── index.html                  # Homepage showcase
├── menu.html                   # 40-leaf interactive digital menu book & searchable list view
├── 404.html                    # Custom branded static 404 page
├── data/
│   └── menu.json               # Single source of truth (11 categories, 67 dishes)
├── css/
│   ├── styles.css              # Design tokens, hero, marquees, wood bands, walnut buttons
│   ├── sauce-buttons.css       # Magnetic sauce button variants & reduced-motion fallbacks
│   └── menu-book.css           # Leather cover, parchment spreads, portrait layout
├── js/
│   ├── menu-service.js         # Fetch, validate, cache & safe DOM helpers for menu.json
│   ├── sauce-interactions.js   # Organic 2D Canvas spring-mesh liquid sauce engine
│   ├── main.js                 # Hero scroll choreography, marquees, lightbox, drawer
│   ├── menu-book.js            # StPageFlip controller, deep links, linear list view
│   └── vendor/
│       ├── page-flip.browser.js
│       └── page-flip.LICENSE.txt
├── Assets/
│   ├── 01_Brand/               # Custom SVG logos & favicons
│   ├── 02_Hero/                # Hero photos, steamer cutouts, gravy & jhol plates
│   ├── 04_Story_and_Poem/      # Hand-folding & poem background photography
│   ├── 05_Typography/          # Local Eczar & DM Sans fonts + SIL OFL licenses
│   ├── 07_Specialities/        # Three exclusive signature plate photos
│   ├── 08_Gallery/             # Four exclusive editorial kitchen photos
│   ├── 09_Garnishes/           # Three alternating transparent photo garnish frames
│   ├── 10_Menu_Extended/       # 65 unique dish photos (9 classics + 56 fusion)
│   ├── 11_Textures/            # dark-walnut.webp & honey-oak.webp surfaces
│   └── 12_Sauces/              # mayo, green chutney & red chutney macro WebPs (137 KB)
├── docs/
│   └── screenshots/            # Real browser screenshots (WebP) & sauce GIF
├── .gitignore
└── README.md
```

---

## Local Installation & Preview

Because `js/menu-service.js` loads `data/menu.json` with `fetch()`, **serve the site over HTTP** (opening `index.html` directly via `file://` may block JSON fetching in modern browsers; an inline error notice explains this if it occurs).

```bash
python -m http.server 8080
```

Then open:

- Homepage: `http://localhost:8080/`
- Menu Book: `http://localhost:8080/menu.html`
- Direct Chapter Link Example: `http://localhost:8080/menu.html?chapter=pahari`

### GitHub Pages Deployment (`v1.0.0`)

Because every asset, font, CSS file, script, and JSON path is relative (`data/menu.json`, `Assets/...`), the project deploys cleanly with zero build step:

1. Push the repository root (`index.html`, `menu.html`, `css/`, `js/`, `data/`, `Assets/`) to GitHub.
2. Open **Settings → Pages**.
3. Set **Source** to **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.
4. Your site will serve over HTTPS with working `fetch("data/menu.json")` and all deep chapter links (`menu.html?chapter=<id>`).

---

## Accessibility & Performance Verification

Measured in **headless Google Chrome** over a local loopback HTTP server (`127.0.0.1`, unthrottled):

- **Subdirectory deployment & dynamic counts:** Verified strictly under `/momo-mania/` prefix (`0` HTTP `400+` errors, `0` broken images across all `98` non-text assets, `0` unused assets, `0` case-sensitive path mismatches); book cover & back cover compute counts live (`67 entries across 9 classics & 7 fusion styles`); `sessionStorage` restores last viewed page (`Pages 8–9` after visiting `pahari`).
- **List view search & filters:** Tested live against `data/menu.json` (`initial: 67`, `gandhoraj: 8`, `veg + under ₹120: 3`, `category pahari: 8`, empty state `zzznomatch: 0` with `Clear all filters` resetting back to `67`).
- **Sauce-button verification:** `10/10` buttons initialized (`3` red, `1` green, `6` mayo), native cursor `"auto"`, live stretch energies (`red: 19.265`, `mayo: 16.145`, `green: 18.386`), settled retraction energy `0`, exact `158×46` width match between animated and reduced-motion states (`0` visible canvases under `prefers-reduced-motion: reduce`), `View All Veg Momos` navigates to `menu.html?chapter=veg`, `0` overflow, `0` console errors, `0` HTTP `400+` responses.
- **Real Lighthouse 12.8.2 scores (local HTTP loopback, unminified static assets):**
  - **`home-desktop`:** Performance **`94`** · Accessibility **`100`** · Best Practices **`100`** · SEO **`100`** *(FCP `452 ms`, LCP `1632 ms`, CLS `0`, TBT `0 ms`)*
  - **`home-mobile`:** Performance **`71`** · Accessibility **`100`** · Best Practices **`100`** · SEO **`100`** *(FCP `2413 ms`, LCP `10513 ms` under simulated slow 4G, CLS `0`, TBT `46 ms`)*
  - **`menu-mobile` (`?chapter=pahari`):** Performance **`80`** · Accessibility **`100`** · Best Practices **`100`** · SEO **`100`** *(FCP `1662 ms`, LCP `5195 ms` under simulated slow 4G, CLS `0`, TBT `8 ms`)*
  - *Note:* Public pages (`index.html`, `menu.html`) are indexable as a fictional portfolio design demonstration with `WebSite` / `CreativeWork` JSON-LD and no fabricated business details, while `404.html` keeps `noindex, nofollow`. A `100` Lighthouse SEO score reflects technical crawlability and metadata hygiene—it does not guarantee search engine rankings. Canonical URLs, `sitemap.xml`, and `robots.txt` are pending the final deployment URL.
- **Cross-browser verification (Chrome & Edge, Chromium engine):** Both Google Chrome and Microsoft Edge passed under `/momo-mania/` subdirectory hosting (`4/4` WOFF2 fonts loaded, `10/10` sauce buttons ready, `67/67` priced entries with `6 pieces`, `0` unconfirmed filter options, `320×640` auto list view + optional book open with `0` overflow, `0` visible canvases under reduced motion, `0` overflows across `17` viewports, `0` console errors, `0` HTTP `400+` responses).
- **Load & stability metrics (unthrottled Chrome loopback):** `TTFB 9 ms`, `DCL 93 ms`, `load 123 ms`, `FCP 164 ms`, `LCP 164 ms`, `CLS 0`. *(Local loopback timings are not equivalent to production field metrics.)*
- **Hero, marquee & book checks:** Header crest visible on hero (`opacity: 0.92`) crossfading to wordmark past `#hero` (`opacity: 1`); hero headline clears `72px` header throughout finale (`titleTop: 107px`); hero copy bottom `360px / 900px` (`1440×900`) and `220px / 600px` (`1280×600`); Veg desktop editorial row renders `3/3` unique dishes with `Veg` markers and drag note hidden (`hasVisibleDuplicate: false`); open Pahari book spread completely fits `1440×900` (`shellTop: 87`, `shellBottom: 809`, `docScrollH: 900`).
- **JSON parity audit:** `67/67` dishes matched previous config (`0` mismatches, `0` missing images, `67/67` unique dish image paths); List view renders `67` dishes across `11` chapters with `0` broken images.
- **Responsive sweep (`17` viewports):** `320×640`, `360×740`, `375×812`, `390×844`, `414×896`, `430×932`, `600×800`, `768×1024`, `820×1180`, `1024×768`, `1280×720`, `1440×900`, `1920×1080`, `2560×1440`, plus short laptops (`1280×600`, `1366×650`) and landscape phone (`844×390`) — **`0` horizontal overflows** on both `index.html` and `menu.html`.
- **DOM & console hygiene:** `30` headings (`0` skipped levels), `0` broken anchor links, `0` console errors, `0` HTTP `400+` responses.
- **Accessibility features:** Skip-to-content link, visible `:focus-visible` outlines tuned to surface polarity, `>= 44px` interactive targets, `aria-live` state announcements, `Escape` focus restoration on the mobile drawer and lightboxes, `aria-hidden` marquee clone isolation, focus-revealed Pause/Play motion controls, and automatic linear menu fallback under `prefers-reduced-motion: reduce`.

### Browser Compatibility Verification

- **Tested & verified:** Headless Google Chrome & Microsoft Edge (Chromium engine) across desktop, tablet, mobile emulation, and Lighthouse `12.8.2`.
- **Not tested in this environment:** Firefox, WebKit/Safari, physical iOS/Android touchscreens, and assistive screen readers (NVDA/VoiceOver).

---

## Known Limitations

- The hero steamer reveal is a **2.5D CSS perspective composition** over transparent photographic cutouts rather than a WebGL 3D model.
- **At narrow `<= 350px` widths (including `320×640`):** `menu.html` automatically opens in the unclipped accessible **List view** with a one-click **Open book view** option so users retain full choice without cramped typography.
- **No backend required:** The deployed website runs entirely as static HTML, CSS, JS, JSON, WOFF2, and WebP files on GitHub Pages or any static host — no Python, Node.js, or database is required for visitors.
- On narrower viewports (`< 1200px`), each classic chapter loops as a 3-item marquee so small screens can swipe horizontally; on desktop (`>= 1200px`), a clean static 3-column editorial row eliminates duplicate cards entirely.
- All `67` entries carry realistic illustrative INR prices (`₹80`–`₹210`), serving quantities (`6 pieces`), and dietary tags inside `data/menu.json` — replace with actual restaurant pricing before commercial use.
- Font files are optimized to local `.woff2` (`200 KB` total, `67.9%` smaller than original `.ttf`).
- No live Lighthouse CLI audit, Firefox/WebKit run, or physical-device touch/screen-reader walkthrough was performed in this environment.
