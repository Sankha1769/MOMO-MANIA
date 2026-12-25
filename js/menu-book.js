/* ==========================================================================
   Momo Mania — Expanded 40-Page Realistic Digital Menu Book Controller
   Loads all menu content dynamically from data/menu.json via js/menu-service.js
   using safe DOM text APIs (no unsanitized innerHTML injection of JSON data).
   ========================================================================== */

(function () {
  "use strict";

  const Service = window.MomoMenuService;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const CHAPTER_PAGES = {
    cover: 0,
    contents: 2,
    veg: 3,
    chicken: 5,
    specials: 7,
    pahari: 9,
    chinese: 13,
    chilli: 17,
    noodle: 21,
    gravy: 25,
    tandoori: 29,
    gandhoraj: 33,
    additional: 37,
    back: 39
  };
  const TOTAL_PAGES = 40;

  const bookStage = document.getElementById("book-stage");
  const flipMount = document.getElementById("flip-book");
  const bookShell = document.getElementById("book-shell");
  const linearEl = document.getElementById("linear-menu");
  const statusEl = document.getElementById("book-status");
  const indicatorEl = document.getElementById("page-indicator");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const viewToggle = document.getElementById("view-toggle");
  const tabButtons = Array.from(document.querySelectorAll(".chapter-tab"));

  const lb = document.getElementById("book-lightbox");
  const lbClose = document.getElementById("lb-close");
  const lbImg = document.getElementById("lb-img");
  const lbMedia = lb ? lb.querySelector(".lightbox-media") : null;
  const lbMeta = document.getElementById("lb-meta");
  const lbTitle = document.getElementById("lb-title");
  const lbPrice = document.getElementById("lb-price");
  const lbDesc = document.getElementById("lb-desc");

  let pageFlip = null;
  let isLinear = false;
  let currentPage = 0;
  let lastTrigger = null;
  let lbOpen = false;
  let leafElements = [];

  const ornamentSvg = `
    <svg width="88" height="14" viewBox="0 0 88 14" fill="none" aria-hidden="true">
      <line x1="0" y1="7" x2="30" y2="7" stroke="currentColor" stroke-width="1" stroke-opacity="0.65"></line>
      <path d="M35 7 L39.5 2.5 L44 7 L48.5 2.5 L53 7 L48.5 11.5 L44 7 L39.5 11.5 Z" stroke="currentColor" stroke-width="1"></path>
      <line x1="58" y1="7" x2="88" y2="7" stroke="currentColor" stroke-width="1" stroke-opacity="0.65"></line>
    </svg>`;

  function protectInteractive(el) {
    ["mousedown", "touchstart", "pointerdown", "click"].forEach((evt) => {
      el.addEventListener(evt, (e) => e.stopPropagation(), { passive: evt === "touchstart" });
    });
  }

  function protectClickOnly(el) {
    el.addEventListener("click", (e) => e.stopPropagation());
  }

  function openLightbox(item, triggerEl, isCutout = false) {
    if (!lb) return;
    lastTrigger = triggerEl instanceof HTMLElement ? triggerEl : document.activeElement;
    lbImg.src = item.image;
    lbImg.alt = item.alt || item.name;
    lbImg.width = item.width || 504;
    lbImg.height = item.height || 378;
    if (lbMedia) lbMedia.classList.toggle("is-cutout", isCutout);
    lbMeta.textContent = [item.category, Service.formatDiet(item.diet)].filter(Boolean).join(" \u00B7 ");
    lbTitle.textContent = item.name;
    lbPrice.textContent = typeof item.price === "number" ? Service.formatPrice(item) : "";
    lbDesc.textContent = [item.description, item.quantity].filter(Boolean).join(" \u00B7 ");
    lb.hidden = false;
    lbOpen = true;
    document.body.classList.add("scroll-locked");
    requestAnimationFrame(() => lbClose.focus());
  }

  function closeLightbox() {
    if (!lbOpen) return;
    lbOpen = false;
    lb.hidden = true;
    document.body.classList.remove("scroll-locked");
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  }

  function createDishRow(item, isCutout = false, showUnconfirmedText = false) {
    const li = Service.createEl("li", "book-dish");
    const thumb = Service.createEl("button", "book-dish-thumb" + (isCutout ? " is-cutout" : ""));
    thumb.type = "button";
    thumb.setAttribute("aria-label", `Inspect ${item.name}`);

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.alt || item.name;
    img.width = item.width || 504;
    img.height = item.height || 378;
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    thumb.appendChild(img);
    protectInteractive(thumb);
    thumb.addEventListener("click", () => openLightbox(item, thumb, isCutout));

    const body = Service.createEl("div", "book-dish-body");
    const isConfirmed = typeof item.price === "number";
    const head = Service.createEl("div", "book-dish-head" + (!isConfirmed && showUnconfirmedText ? " is-unconfirmed" : ""));
    head.appendChild(Service.createEl("h3", "book-dish-name", item.name));

    if (isConfirmed) {
      head.appendChild(Service.createEl("span", "book-dish-price", Service.formatPrice(item)));
    } else if (showUnconfirmedText) {
      head.appendChild(Service.createEl("span", "book-dish-price is-unconfirmed", "Price unconfirmed"));
    }

    body.appendChild(head);
    const descLine = item.quantity && !(item.description || "").toLowerCase().includes("piece")
      ? `${item.description} (${item.quantity})`
      : item.description;
    body.appendChild(Service.createEl("p", "book-dish-desc", descLine));
    protectClickOnly(body);

    const dietLabel = Service.formatDiet(item.diet);
    if (dietLabel) {
      body.appendChild(Service.createEl("span", "book-diet" + (item.diet === "non-veg" ? " is-nonveg" : ""), dietLabel));
    }

    li.appendChild(thumb);
    li.appendChild(body);
    return li;
  }

  function createFusionCard(item) {
    const article = Service.createEl("article", "fusion-card");
    const photoBtn = Service.createEl("button", "fusion-photo-btn");
    photoBtn.type = "button";
    photoBtn.setAttribute("aria-label", `Inspect ${item.name}`);

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.alt || item.name;
    img.width = item.width || 504;
    img.height = item.height || 378;
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    photoBtn.appendChild(img);
    protectInteractive(photoBtn);
    photoBtn.addEventListener("click", () => openLightbox(item, photoBtn, false));

    const metaRow = Service.createEl("div", "fusion-meta-row");
    metaRow.appendChild(Service.createEl("h3", "fusion-card-name", item.name));
    if (typeof item.price === "number") {
      metaRow.appendChild(Service.createEl("span", "fusion-card-price", Service.formatPrice(item)));
    }

    const subText = [Service.formatDiet(item.diet), item.quantity].filter(Boolean).join(" \u00B7 ");
    const subMeta = subText
      ? Service.createEl("span", "fusion-sub-meta" + (item.diet === "non-veg" ? " is-nonveg" : ""), subText)
      : null;

    const desc = Service.createEl("p", "fusion-card-desc", item.description);
    protectClickOnly(desc);
    protectClickOnly(metaRow);

    article.appendChild(photoBtn);
    article.appendChild(metaRow);
    if (subMeta) {
      protectClickOnly(subMeta);
      article.appendChild(subMeta);
    }
    article.appendChild(desc);
    return article;
  }

  function makeLeaf(density, extraClass = "") {
    const leaf = Service.createEl("div", `book-leaf ${extraClass}`.trim());
    leaf.dataset.density = density;
    return leaf;
  }

  function buildPhysicalPages() {
    const pages = [];
    const allDishes = Service.getAllDishes();
    const fusionCount = Service.getFusionChapters().length;
    const classicCount = Service.getClassicChapters().reduce((s, c) => s + Service.getDishesByCategory(c.id).length, 0);
    const totalCount = allDishes.length;

    // 0: Front Cover (hard)
    const p0 = makeLeaf("hard", "leaf-hard leaf-cover-front");
    p0.innerHTML = `
      <div class="leaf-inner">
        <div class="cover-frame">
          <img class="cover-logo" src="Assets/01_Brand/logo-stacked-dark.svg" alt="Momo Mania" width="180" height="68" draggable="false">
          <div class="cover-ornament">${ornamentSvg}</div>
          <p class="cover-title">House Menu</p>
          <p class="cover-subtitle">${totalCount} entries across ${classicCount} classics &amp; ${fusionCount} fusion styles</p>
          <p class="cover-edition">Expanded Concept Edition</p>
          <button type="button" class="cover-open-btn" id="btn-open-cover">Open cover <span aria-hidden="true">&rarr;</span></button>
        </div>
      </div>
    `;
    const openBtn = p0.querySelector("#btn-open-cover");
    protectInteractive(openBtn);
    openBtn.addEventListener("click", () => turnToPage(1));
    pages.push(p0);

    // 1: Inside Front Cover Endpaper (hard) — single discreet disclosure
    const p1 = makeLeaf("hard", "leaf-hard");
    const p1Inner = Service.createEl("div", "leaf-inner");
    const p1Frame = Service.createEl("div", "cover-frame");
    const endCopy = Service.createEl("div", "endpaper-copy");
    endCopy.appendChild(Service.createEl("p", "endpaper-quote", "\u201CSteamed tender in woven bamboo, finished across mountain herbs, wok glazes, tandoor smoke, and aromatic Gandhoraj lime.\u201D"));
    const rule = Service.createEl("div", "endpaper-rule");
    rule.setAttribute("aria-hidden", "true");
    endCopy.appendChild(rule);
    endCopy.appendChild(Service.createEl("p", "endpaper-meta", Service.getData().disclosure || "Illustrative demo menu."));
    p1Frame.appendChild(endCopy);
    p1Inner.appendChild(p1Frame);
    p1.appendChild(p1Inner);
    pages.push(p1);

    // 2: Complete Table of Contents
    const p2 = makeLeaf("soft", "leaf-parchment");
    const p2Inner = Service.createEl("div", "leaf-inner");
    const p2Border = Service.createEl("div", "page-border");
    p2Border.appendChild(Service.createEl("p", "page-folio-label", "Contents"));
    p2Border.appendChild(Service.createEl("h1", "page-title-sm", "Menu Book"));

    const makeTocEntry = (key, name, meta) => {
      const li = document.createElement("li");
      const btn = Service.createEl("button", "toc-btn");
      btn.type = "button";
      btn.appendChild(Service.createEl("span", "toc-name", name));
      btn.appendChild(Service.createEl("span", "toc-meta", meta));
      protectInteractive(btn);
      btn.addEventListener("click", () => turnToChapter(key));
      li.appendChild(btn);
      return li;
    };

    p2Border.appendChild(Service.createEl("p", "toc-group-label", "Classics (demo prices)"));
    const tocC = Service.createEl("ol", "toc-list");
    const classicMeta = { veg: 2, chicken: 4, specials: 6 };
    Service.getClassicChapters().forEach((ch) => {
      const count = Service.getDishesByCategory(ch.id).length;
      tocC.appendChild(makeTocEntry(ch.id, ch.title, `p. ${classicMeta[ch.id]} \u00B7 ${count}`));
    });
    p2Border.appendChild(tocC);

    p2Border.appendChild(Service.createEl("p", "toc-group-label", "Fusion styles"));
    const tocF = Service.createEl("ol", "toc-list");
    const fusionMetaPages = { pahari: 8, chinese: 12, chilli: 16, noodle: 20, gravy: 24, tandoori: 28, gandhoraj: 32 };
    Service.getFusionChapters().forEach((fc) => {
      const count = Service.getDishesByCategory(fc.id).length;
      tocF.appendChild(makeTocEntry(fc.id, fc.title, `p. ${fusionMetaPages[fc.id]} \u00B7 ${count}`));
    });
    p2Border.appendChild(tocF);

    p2Border.appendChild(Service.createEl("p", "toc-group-label", "Showcase"));
    const tocE = Service.createEl("ol", "toc-list");
    tocE.appendChild(makeTocEntry("additional", "Additional varieties", `p. 36 \u00B7 ${Service.getAdditionalVarieties().length}`));
    p2Border.appendChild(tocE);
    p2Border.appendChild(Service.createEl("p", "page-number", "1"));
    p2Inner.appendChild(p2Border);
    p2.appendChild(p2Inner);
    pages.push(p2);

    // 3..8: Classic chapters
    const classicPages = { veg: [2, 3], chicken: [4, 5], specials: [6, 7] };
    Service.getClassicChapters().forEach((ch) => {
      const items = Service.getDishesByCategory(ch.id);
      const featureItem = items.find((d) => d.id === ch.featureId) || items[0];
      const [numL, numR] = classicPages[ch.id];

      const left = makeLeaf("soft", "leaf-parchment");
      const lInner = Service.createEl("div", "leaf-inner");
      const lBorder = Service.createEl("div", "page-border");
      lBorder.appendChild(Service.createEl("p", "page-folio-label", `Classic \u00B7 ${ch.label}`));
      lBorder.appendChild(Service.createEl("h2", "page-title", ch.title));
      const orn = Service.createEl("div", "page-ornament");
      orn.innerHTML = ornamentSvg;
      lBorder.appendChild(orn);
      lBorder.appendChild(Service.createEl("p", "page-intro", ch.intro));

      const fig = Service.createEl("figure", "page-feature-frame");
      const imgBtn = Service.createEl("button", "page-photo-btn");
      imgBtn.type = "button";
      imgBtn.setAttribute("aria-label", `Inspect ${featureItem.name}`);
      const fImg = document.createElement("img");
      fImg.src = featureItem.image;
      fImg.alt = featureItem.alt;
      fImg.width = featureItem.width || 504;
      fImg.height = featureItem.height || 378;
      fImg.loading = "lazy";
      fImg.decoding = "async";
      fImg.draggable = false;
      imgBtn.appendChild(fImg);
      protectInteractive(imgBtn);
      imgBtn.addEventListener("click", () => openLightbox(featureItem, imgBtn));
      fig.appendChild(imgBtn);
      fig.appendChild(Service.createEl("figcaption", "page-feature-caption", `${featureItem.name} \u2014 ${Service.formatPrice(featureItem)}`));
      lBorder.appendChild(fig);
      lBorder.appendChild(Service.createEl("p", "page-number", String(numL)));
      lInner.appendChild(lBorder);
      left.appendChild(lInner);
      pages.push(left);

      const right = makeLeaf("soft", "leaf-parchment");
      const rInner = Service.createEl("div", "leaf-inner");
      const rBorder = Service.createEl("div", "page-border");
      rBorder.appendChild(Service.createEl("p", "page-folio-label", "Plates & prices"));
      const list = Service.createEl("ul", "book-dish-list");
      items.forEach((item) => list.appendChild(createDishRow(item, false, false)));
      rBorder.appendChild(list);
      rBorder.appendChild(Service.createEl("p", "page-number", String(numR)));
      rInner.appendChild(rBorder);
      right.appendChild(rInner);
      pages.push(right);
    });

    // 9..36: Seven Fusion Chapters (4 leaves each = 2 dishes/leaf)
    let printedPageNum = 8;
    Service.getFusionChapters().forEach((fc) => {
      const items = Service.getDishesByCategory(fc.id);
      for (let chunkIdx = 0; chunkIdx < 4; chunkIdx++) {
        const pair = items.slice(chunkIdx * 2, chunkIdx * 2 + 2);
        const leaf = makeLeaf("soft", "leaf-parchment");
        const inner = Service.createEl("div", "leaf-inner");
        const border = Service.createEl("div", "page-border");

        if (chunkIdx === 0) {
          border.appendChild(Service.createEl("p", "page-folio-label", `Fusion Chapter \u00B7 ${fc.shortLabel}`));
          border.appendChild(Service.createEl("h2", "page-title-sm", fc.title));
          const chRule = Service.createEl("div", "chapter-rule");
          chRule.setAttribute("aria-hidden", "true");
          border.appendChild(chRule);
        } else {
          border.appendChild(Service.createEl("p", "page-folio-label", `${fc.title} \u00B7 continued`));
        }

        const pairWrap = Service.createEl("div", "fusion-pair" + (chunkIdx === 0 ? " is-opening-leaf" : ""));
        pair.forEach((it) => pairWrap.appendChild(createFusionCard(it)));
        border.appendChild(pairWrap);
        border.appendChild(Service.createEl("p", "page-number", String(printedPageNum++)));

        inner.appendChild(border);
        leaf.appendChild(inner);
        pages.push(leaf);
      }
    });

    // 37: Additional Varieties (p. 36)
    const p37 = makeLeaf("soft", "leaf-parchment");
    const p37Inner = Service.createEl("div", "leaf-inner");
    const p37Border = Service.createEl("div", "page-border");
    p37Border.appendChild(Service.createEl("p", "page-folio-label", "Showcase \u00B7 Additional"));
    p37Border.appendChild(Service.createEl("h2", "page-title", "Additional varieties"));
    const orn37 = Service.createEl("div", "page-ornament");
    orn37.innerHTML = ornamentSvg;
    p37Border.appendChild(orn37);
    p37Border.appendChild(Service.createEl("p", "page-intro", "Hero showcase preparations. Prices are left unconfirmed in this demo."));
    const addList = Service.createEl("ul", "book-dish-list");
    Service.getAdditionalVarieties().forEach((item) => addList.appendChild(createDishRow(item, true, true)));
    p37Border.appendChild(addList);
    p37Border.appendChild(Service.createEl("p", "page-number", "36"));
    p37Inner.appendChild(p37Border);
    p37.appendChild(p37Inner);
    pages.push(p37);

    // 38: Poem & Colophon (p. 37)
    const p38 = makeLeaf("soft", "leaf-parchment");
    p38.innerHTML = `
      <div class="leaf-inner">
        <div class="page-border">
          <div class="closing-poem-box">
            <p class="closing-poem">
              Flour on the fingers,<br>
              steam in the evening light.<br>
              Six little parcels,<br>
              one spoonful of fire.
            </p>
            <p class="closing-chutney-note">House chutney is ground coarse from roasted dried chillies, garlic, and tomato.</p>
            <img class="closing-mark" src="Assets/01_Brand/logo-mark-rust.svg" alt="" width="36" height="30" aria-hidden="true" draggable="false">
            <div>
              <a class="closing-home-link" href="index.html">Return to homepage</a>
            </div>
          </div>
          <p class="page-number">37</p>
        </div>
      </div>
    `;
    protectInteractive(p38.querySelector(".closing-home-link"));
    pages.push(p38);

    // 39: Back Cover (hard)
    const p39 = makeLeaf("hard", "leaf-hard leaf-cover-back");
    p39.innerHTML = `
      <div class="leaf-inner">
        <div class="cover-frame">
          <img class="cover-mark-back" src="Assets/01_Brand/logo-mark-cream.svg" alt="" width="54" height="44" aria-hidden="true" draggable="false">
          <p class="cover-title">Momo Mania</p>
          <p class="cover-subtitle">Expanded Concept Edition</p>
          <p class="cover-edition">${totalCount} entries &middot; Showcase only</p>
          <button type="button" class="cover-open-btn" id="btn-back-front"><span aria-hidden="true">&larr;</span> Back to front cover</button>
        </div>
      </div>
    `;
    const backBtn = p39.querySelector("#btn-back-front");
    protectInteractive(backBtn);
    backBtn.addEventListener("click", () => turnToPage(0));
    pages.push(p39);

    return pages;
  }

  function preloadNearby(pageIndex) {
    const start = Math.max(0, pageIndex - 2);
    const end = Math.min(leafElements.length - 1, pageIndex + 3);
    for (let i = start; i <= end; i++) {
      leafElements[i].querySelectorAll('img[loading="lazy"]').forEach((im) => {
        im.loading = "eager";
      });
    }
  }

  function chapterForPage(pageIndex) {
    if (pageIndex <= 2) return "cover";
    if (pageIndex <= 4) return "veg";
    if (pageIndex <= 6) return "chicken";
    if (pageIndex <= 8) return "specials";
    if (pageIndex <= 12) return "pahari";
    if (pageIndex <= 16) return "chinese";
    if (pageIndex <= 20) return "chilli";
    if (pageIndex <= 24) return "noodle";
    if (pageIndex <= 28) return "gravy";
    if (pageIndex <= 32) return "tandoori";
    if (pageIndex <= 36) return "gandhoraj";
    return "additional";
  }

  function labelForPage(pageIndex) {
    if (pageIndex === 0) return "Cover";
    if (pageIndex === TOTAL_PAGES - 1) return "Back cover";
    const orient = pageFlip ? pageFlip.getOrientation() : "landscape";
    if (orient === "portrait") {
      if (pageIndex === 1) return "Inside cover";
      if (pageIndex === 2) return "Contents";
      return `Page ${pageIndex - 1} / 37`;
    }
    if (pageIndex <= 2) return "Contents";
    const leftNum = pageIndex % 2 === 1 ? pageIndex - 1 : pageIndex - 2;
    return `Pages ${leftNum}\u2013${Math.min(leftNum + 1, 37)}`;
  }

  const SESSION_PAGE_KEY = "momo_mania_last_page";

  function hasExplicitChapterParam() {
    const qs = new URLSearchParams(window.location.search).get("chapter");
    const h = (window.location.hash || "").replace("#", "");
    return Boolean((qs && CHAPTER_PAGES[qs.toLowerCase()] !== undefined) || (h && CHAPTER_PAGES[h.toLowerCase()] !== undefined));
  }

  function readRequestedChapter() {
    const qs = new URLSearchParams(window.location.search).get("chapter");
    if (qs && CHAPTER_PAGES[qs.toLowerCase()] !== undefined) return qs.toLowerCase();
    const h = (window.location.hash || "").replace("#", "").toLowerCase();
    if (h && CHAPTER_PAGES[h] !== undefined) return h;
    return "cover";
  }

  function readSavedPageIndex() {
    try {
      const raw = window.sessionStorage.getItem(SESSION_PAGE_KEY);
      const n = raw !== null ? parseInt(raw, 10) : NaN;
      if (!Number.isNaN(n) && n >= 0 && n < TOTAL_PAGES) return n;
    } catch {}
    return null;
  }

  function savePageIndex(pageIndex) {
    try {
      window.sessionStorage.setItem(SESSION_PAGE_KEY, String(pageIndex));
    } catch {}
  }

  function syncUiForPage(pageIndex) {
    currentPage = pageIndex;
    savePageIndex(pageIndex);
    preloadNearby(pageIndex);

    const isCoverFront = pageIndex === 0;
    const isCoverBack = pageIndex === TOTAL_PAGES - 1;
    if (bookStage) {
      bookStage.classList.toggle("is-cover-front", isCoverFront);
      bookStage.classList.toggle("is-cover-back", isCoverBack);
      bookStage.classList.toggle("is-open", !isCoverFront && !isCoverBack);
    }

    const active = chapterForPage(pageIndex);
    tabButtons.forEach((btn) => {
      const isCur = btn.dataset.chapter === active;
      if (isCur) {
        btn.setAttribute("aria-current", "page");
        btn.scrollIntoView({ inline: "center", block: "nearest", behavior: "auto" });
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    if (btnPrev) btnPrev.disabled = pageIndex <= 0;
    if (btnNext) btnNext.disabled = pageIndex >= TOTAL_PAGES - 1;
    if (indicatorEl) indicatorEl.textContent = labelForPage(pageIndex);
    if (statusEl) statusEl.textContent = `Showing ${labelForPage(pageIndex)}.`;

    const urlKey = pageIndex === 0 ? "cover" : pageIndex === 2 ? "contents" : active;
    if (window.history && window.history.replaceState) {
      const nextUrl = `${window.location.pathname}?chapter=${urlKey}`;
      if (window.location.pathname + window.location.search !== nextUrl) {
        window.history.replaceState(null, "", nextUrl);
      }
    }
  }

  function turnToPage(idx) {
    const target = Math.max(0, Math.min(TOTAL_PAGES - 1, idx));
    if (!pageFlip) return;
    preloadNearby(target);
    pageFlip.flip(target);
  }

  function turnToChapter(id) {
    const target = CHAPTER_PAGES[id] !== undefined ? CHAPTER_PAGES[id] : 0;
    if (isLinear) {
      const sec = document.getElementById(`linear-${id}`);
      if (sec) sec.scrollIntoView({ behavior: prefersReducedMotion.matches ? "auto" : "smooth" });
      return;
    }
    turnToPage(target);
  }

  const filterState = {
    query: "",
    category: "all",
    diet: "all",
    price: "all"
  };

  function matchesPriceFilter(item, mode) {
    if (mode === "all") return true;
    const p = typeof item.price === "number" ? item.price : null;
    if (p === null) return false;
    if (mode === "under-120") return p < 120;
    if (mode === "120-150") return p >= 120 && p <= 150;
    if (mode === "151-180") return p >= 151 && p <= 180;
    if (mode === "over-180") return p > 180;
    return true;
  }

  function buildLinearMenu() {
    linearEl.textContent = "";
    const allDishes = Service.getAllDishes();
    const allCategories = Service.getCategories();

    const head = document.createElement("div");
    head.appendChild(Service.createEl("h1", "linear-intro-heading", "Momo Mania Full Menu"));
    head.appendChild(Service.createEl("p", "page-intro", Service.getData().disclosure || ""));
    linearEl.appendChild(head);

    if (window.innerWidth <= 350 && !prefersReducedMotion.matches && window.St && window.St.PageFlip) {
      const narrowNote = Service.createEl("div", "linear-narrow-note");
      narrowNote.appendChild(Service.createEl("span", "", "Shown in list view for comfortable reading on narrow screens."));
      const openBookBtn = Service.createEl("button", "linear-narrow-btn", "Open book view");
      openBookBtn.type = "button";
      openBookBtn.addEventListener("click", () => {
        ensureBookInitialized(readRequestedChapter());
        setLinearMode(false, null);
      });
      narrowNote.appendChild(openBookBtn);
      linearEl.appendChild(narrowNote);
    }

    // Lightweight editorial search & filter toolbar (List View only — never clutters book)
    const toolbar = Service.createEl("div", "linear-filters");
    toolbar.setAttribute("role", "search");
    toolbar.setAttribute("aria-label", "Filter and search menu dishes");

    const searchWrap = Service.createEl("label", "linear-filter-field linear-filter-search");
    searchWrap.appendChild(Service.createEl("span", "linear-filter-label", "Search"));
    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.id = "linear-search";
    searchInput.placeholder = "Dish name or ingredient…";
    searchInput.autocomplete = "off";
    searchInput.value = filterState.query;
    searchWrap.appendChild(searchInput);

    const catWrap = Service.createEl("label", "linear-filter-field");
    catWrap.appendChild(Service.createEl("span", "linear-filter-label", "Category"));
    const catSelect = document.createElement("select");
    catSelect.id = "linear-cat-filter";
    const allOpt = document.createElement("option");
    allOpt.value = "all";
    allOpt.textContent = `All (${allDishes.length})`;
    catSelect.appendChild(allOpt);
    allCategories.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = `${c.title} (${Service.getDishesByCategory(c.id).length})`;
      catSelect.appendChild(opt);
    });
    catSelect.value = filterState.category;
    catWrap.appendChild(catSelect);

    const dietWrap = Service.createEl("label", "linear-filter-field");
    dietWrap.appendChild(Service.createEl("span", "linear-filter-label", "Dietary"));
    const dietSelect = document.createElement("select");
    dietSelect.id = "linear-diet-filter";
    [["all", "All"], ["veg", "Veg only"], ["non-veg", "Non-veg only"]].forEach(([v, lbl]) => {
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = lbl;
      dietSelect.appendChild(opt);
    });
    dietSelect.value = filterState.diet;
    dietWrap.appendChild(dietSelect);

    const priceWrap = Service.createEl("label", "linear-filter-field");
    priceWrap.appendChild(Service.createEl("span", "linear-filter-label", "Price"));
    const priceSelect = document.createElement("select");
    priceSelect.id = "linear-price-filter";
    [
      ["all", "All prices"],
      ["under-120", "Under ₹120"],
      ["120-150", "₹120–₹150"],
      ["151-180", "₹151–₹180"],
      ["over-180", "Over ₹180"]
    ].forEach(([v, lbl]) => {
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = lbl;
      priceSelect.appendChild(opt);
    });
    priceSelect.value = filterState.price;
    priceWrap.appendChild(priceSelect);

    const clearBtn = Service.createEl("button", "linear-clear-btn", "Clear filters");
    clearBtn.type = "button";
    clearBtn.id = "linear-clear-filters";

    toolbar.appendChild(searchWrap);
    toolbar.appendChild(catWrap);
    toolbar.appendChild(dietWrap);
    toolbar.appendChild(priceWrap);
    toolbar.appendChild(clearBtn);
    linearEl.appendChild(toolbar);

    const metaBar = Service.createEl("p", "linear-results-meta");
    metaBar.id = "linear-results-meta";
    metaBar.setAttribute("aria-live", "polite");
    linearEl.appendChild(metaBar);

    const resultsContainer = document.createElement("div");
    resultsContainer.id = "linear-results";
    linearEl.appendChild(resultsContainer);

    function renderResults() {
      resultsContainer.textContent = "";
      const q = filterState.query.trim().toLowerCase();
      const matched = allDishes.filter((d) => {
        if (filterState.category !== "all" && d.categoryId !== filterState.category) return false;
        if (filterState.diet !== "all" && d.diet !== filterState.diet) return false;
        if (!matchesPriceFilter(d, filterState.price)) return false;
        if (q) {
          const hay = `${d.name} ${d.description} ${d.category} ${d.diet || ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const hasFilter = q || filterState.category !== "all" || filterState.diet !== "all" || filterState.price !== "all";
      clearBtn.hidden = !hasFilter;
      metaBar.textContent = `Showing ${matched.length} of ${allDishes.length} entries`;

      if (matched.length === 0) {
        const empty = Service.createEl("div", "linear-empty");
        empty.appendChild(Service.createEl("h2", "linear-empty-title", "No matching dishes"));
        empty.appendChild(Service.createEl("p", "page-intro", "Try a broader keyword or clear your active filters to browse all entries."));
        const resetBtn = Service.createEl("button", "linear-clear-btn is-visible", "Clear all filters");
        resetBtn.type = "button";
        resetBtn.addEventListener("click", resetFilters);
        empty.appendChild(resetBtn);
        resultsContainer.appendChild(empty);
        return;
      }

      allCategories.forEach((cat) => {
        const catItems = matched.filter((d) => d.categoryId === cat.id);
        if (!catItems.length) return;
        const sec = Service.createEl("section", "linear-chapter");
        sec.id = `linear-${cat.id}`;
        sec.appendChild(Service.createEl("h2", "", cat.title));
        sec.appendChild(Service.createEl("p", "page-intro", cat.intro || ""));
        const ul = Service.createEl("ul", "book-dish-list");
        catItems.forEach((d) => ul.appendChild(createDishRow(d, cat.id === "additional", false)));
        sec.appendChild(ul);
        resultsContainer.appendChild(sec);
      });
    }

    function resetFilters() {
      filterState.query = "";
      filterState.category = "all";
      filterState.diet = "all";
      filterState.price = "all";
      searchInput.value = "";
      catSelect.value = "all";
      dietSelect.value = "all";
      priceSelect.value = "all";
      renderResults();
    }

    searchInput.addEventListener("input", () => { filterState.query = searchInput.value; renderResults(); });
    catSelect.addEventListener("change", () => { filterState.category = catSelect.value; renderResults(); });
    dietSelect.addEventListener("change", () => { filterState.diet = dietSelect.value; renderResults(); });
    priceSelect.addEventListener("change", () => { filterState.price = priceSelect.value; renderResults(); });
    clearBtn.addEventListener("click", resetFilters);

    renderResults();
  }

  function setLinearMode(enabled, scrollChapter = null) {
    isLinear = enabled;
    document.body.dataset.view = enabled ? "linear" : "book";
    if (viewToggle) {
      viewToggle.setAttribute("aria-pressed", String(enabled));
      viewToggle.textContent = enabled ? "Book view" : "List view";
    }
    bookShell.hidden = enabled;
    linearEl.hidden = !enabled;
    if (enabled) {
      buildLinearMenu();
      if (scrollChapter) {
        const sec = document.getElementById(`linear-${scrollChapter}`);
        if (sec) requestAnimationFrame(() => sec.scrollIntoView({ behavior: "auto" }));
      }
    } else if (pageFlip) {
      pageFlip.update();
    }
  }

  function ensureBookInitialized(startKey) {
    if (pageFlip || !window.St || !window.St.PageFlip) return;
    const hasExplicit = hasExplicitChapterParam();
    const savedPage = !hasExplicit ? readSavedPageIndex() : null;
    const startPage = savedPage !== null
      ? savedPage
      : (CHAPTER_PAGES[startKey] !== undefined ? CHAPTER_PAGES[startKey] : 0);

    leafElements = buildPhysicalPages();
    flipMount.textContent = "";
    leafElements.forEach((leaf) => flipMount.appendChild(leaf));

    pageFlip = new window.St.PageFlip(flipMount, {
      width: 470,
      height: 590,
      size: "stretch",
      minWidth: 280,
      maxWidth: 500,
      minHeight: 400,
      maxHeight: 595,
      drawShadow: true,
      maxShadowOpacity: 0.42,
      showCover: true,
      flippingTime: 760,
      usePortrait: true,
      mobileScrollSupport: true,
      swipeDistance: 30,
      showPageCorners: true,
      clickEventForward: true,
      disableFlipByClick: false,
      startPage
    });

    pageFlip.loadFromHTML(flipMount.querySelectorAll(".book-leaf"));
    pageFlip.on("flip", (e) => syncUiForPage(e.data));
    pageFlip.on("changeOrientation", () => syncUiForPage(pageFlip.getCurrentPageIndex()));

    syncUiForPage(startPage);
  }

  function initBook() {
    const startKey = readRequestedChapter();
    if (prefersReducedMotion.matches || !window.St || !window.St.PageFlip || window.innerWidth <= 350) {
      setLinearMode(true, startKey !== "cover" ? startKey : null);
      return;
    }
    ensureBookInitialized(startKey);
  }

  tabButtons.forEach((btn) => btn.addEventListener("click", () => turnToChapter(btn.dataset.chapter)));
  if (btnPrev) btnPrev.addEventListener("click", () => pageFlip && pageFlip.flipPrev());
  if (btnNext) btnNext.addEventListener("click", () => pageFlip && pageFlip.flipNext());
  if (viewToggle) viewToggle.addEventListener("click", () => {
    if (isLinear && !pageFlip) ensureBookInitialized(readRequestedChapter());
    setLinearMode(!isLinear, null);
  });

  document.addEventListener("keydown", (event) => {
    if (lbOpen) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      }
      return;
    }
    if (isLinear || !pageFlip) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      pageFlip.flipNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      pageFlip.flipPrev();
    } else if (event.key === "Home") {
      event.preventDefault();
      turnToPage(0);
    } else if (event.key === "End") {
      event.preventDefault();
      turnToPage(TOTAL_PAGES - 1);
    }
  });

  if (lb && lbClose) {
    lbClose.addEventListener("click", closeLightbox);
    lb.querySelectorAll("[data-close-lb]").forEach((el) => el.addEventListener("click", closeLightbox));
  }

  window.addEventListener("popstate", () => turnToChapter(readRequestedChapter()));
  window.addEventListener("hashchange", () => turnToChapter(readRequestedChapter()));

  if (typeof prefersReducedMotion.addEventListener === "function") {
    prefersReducedMotion.addEventListener("change", () => {
      if (prefersReducedMotion.matches && !isLinear) setLinearMode(true, null);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    Service.load()
      .then(() => initBook())
      .catch((err) => {
        if (bookShell) bookShell.hidden = true;
        if (linearEl) {
          linearEl.hidden = false;
          Service.showLoadError(linearEl, err);
        }
      });
  });
})();
