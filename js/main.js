/* ==========================================================================
   Momo Mania — Unified 2.5D Hero Scroll Choreography, Marquees & JSON Render
   All menu, speciality, gallery, and contact data load dynamically from
   data/menu.json via js/menu-service.js using safe DOM text APIs.
   ========================================================================== */

(function () {
  "use strict";

  const Service = window.MomoMenuService;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ------------------------------------------------------------------------
     Header background & single-heading hero continuity
     Hide the header wordmark while the hero h1 "Momo Mania" is visible so
     the title is never visually repeated inside the hero sequence.
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = document.getElementById("site-header");
    const hero = document.getElementById("hero");
    if (!header) return;
    const update = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 40);
      if (hero) {
        const threshold = Math.max(200, hero.offsetHeight - window.innerHeight * 0.25);
        header.classList.toggle("is-past-hero", window.scrollY >= threshold);
      } else {
        header.classList.add("is-past-hero");
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Accessible mobile drawer (reliable Escape focus restoration)
     ------------------------------------------------------------------------ */
  function initMobileDrawer() {
    const toggle = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    const closeBtn = document.getElementById("drawer-close");
    if (!toggle || !drawer || !closeBtn) return;

    let closeTimer = null;
    let isOpen = false;
    let lastFocused = null;

    const getFocusable = () =>
      Array.from(
        drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );

    function openDrawer() {
      clearTimeout(closeTimer);
      isOpen = true;
      lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : toggle;
      drawer.hidden = false;
      document.body.classList.add("scroll-locked");
      toggle.setAttribute("aria-expanded", "true");
      requestAnimationFrame(() => {
        drawer.classList.add("is-open");
        closeBtn.focus();
      });
    }

    function closeDrawer(restoreFocus = true) {
      if (!isOpen) return;
      isOpen = false;
      drawer.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("scroll-locked");
      if (restoreFocus && lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
      clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        drawer.hidden = true;
      }, prefersReducedMotion.matches ? 0 : 280);
    }

    toggle.addEventListener("click", openDrawer);
    closeBtn.addEventListener("click", () => closeDrawer(true));
    drawer.querySelectorAll("[data-close-drawer]").forEach((el) => {
      el.addEventListener("click", () => closeDrawer(el.tagName !== "A"));
    });

    document.addEventListener("keydown", (event) => {
      if (!isOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer(true);
        return;
      }
      if (event.key === "Tab") {
        const focusables = getFocusable();
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 768 && isOpen) closeDrawer(false);
    });
  }

  /* ------------------------------------------------------------------------
     Unified Full-Screen Hero Three-Dish Scroll Choreography (2.5D CSS)
     ------------------------------------------------------------------------ */
  function initHeroSteamerScroll() {
    const hero = document.getElementById("hero");
    const photoLayer = document.getElementById("hero-photo-layer");
    const studioGlow = document.getElementById("hero-studio-glow");
    const heroCopy = document.getElementById("hero-copy");
    const subIntro = document.getElementById("hero-sub-intro");
    const subOpen = document.getElementById("hero-sub-open");
    const subTrio = document.getElementById("hero-sub-trio");
    const heroCta = document.getElementById("hero-cta");
    const scrollCue = document.getElementById("hero-scroll-cue");

    const steamerLayer = document.getElementById("hero-steamer-layer");
    const steamerWrap = document.getElementById("hero-dish-center");
    const rig = document.getElementById("steamer-rig");
    const basket = document.getElementById("steamer-basket");
    const lid = document.getElementById("steamer-lid");
    const interiorShadow = document.getElementById("steamer-interior-shadow");
    const tableShadow = document.getElementById("steamer-table-shadow");
    const steam = document.getElementById("steamer-steam");

    const dishLeft = document.getElementById("hero-dish-left");
    const dishRight = document.getElementById("hero-dish-right");
    const labelLeft = document.getElementById("trio-label-left");
    const labelRight = document.getElementById("trio-label-right");
    const labelCenter = document.getElementById("trio-label-center");

    if (!hero || !photoLayer || !steamerLayer || !rig || !basket || !lid) return;

    let rafId = null;

    function getResponsiveTrioTargets() {
      const vw = window.innerWidth;
      if (vw < 768) {
        return {
          centerLiftY: -Math.min(Math.round(window.innerHeight * 0.25), 192),
          centerScale: 0.80,
          sideOffsetXpx: Math.min(Math.round(vw * 0.25), 102),
          sideOffsetYpx: 6,
          arcLiftYpx: -22,
          sideFinalScale: 1.02
        };
      }
      if (vw < 1024) {
        return {
          centerLiftY: -24,
          centerScale: 0.86,
          sideOffsetXpx: Math.min(Math.round(vw * 0.315), 262),
          sideOffsetYpx: 8,
          arcLiftYpx: -30,
          sideFinalScale: 1.04
        };
      }
      const stageW = Math.min(vw * 0.92, 1460);
      return {
        centerLiftY: -26,
        centerScale: 0.90,
        sideOffsetXpx: Math.round(Math.min(stageW * 0.295, 422)),
        sideOffsetYpx: 10,
        arcLiftYpx: -34,
        sideFinalScale: 1.08
      };
    }

    function applyProgress(rawProgress) {
      const p = clamp(rawProgress, 0, 1);
      const t = getResponsiveTrioTargets();

      const photoOut = 1 - smoothstep(0.06, 0.22, p);
      const photoScale = lerp(1, 1.045, smoothstep(0, 0.24, p));
      photoLayer.style.opacity = photoOut.toFixed(3);
      photoLayer.style.transform = `scale(${photoScale.toFixed(4)})`;

      if (studioGlow) studioGlow.style.opacity = smoothstep(0.08, 0.28, p).toFixed(3);

      if (heroCta) {
        const ctaOut = 1 - smoothstep(0.02, 0.13, p);
        heroCta.style.opacity = ctaOut.toFixed(3);
        heroCta.style.transform = `translate3d(0, ${lerp(-14, 0, ctaOut).toFixed(1)}px, 0)`;
        heroCta.style.pointerEvents = ctaOut < 0.15 ? "none" : "auto";
      }

      if (scrollCue) scrollCue.style.opacity = (1 - smoothstep(0.01, 0.10, p)).toFixed(3);

      if (heroCopy) {
        const crownT = easeInOutCubic(smoothstep(0.06, 0.28, p));
        const isShort = window.innerHeight <= 640;
        const copyScale = lerp(1, isShort ? 0.64 : (window.innerWidth < 768 ? 0.72 : 0.70), crownT);
        // Keep the heading comfortably below the sticky header across the entire scroll sequence
        const shiftTarget = isShort ? 10 : (window.innerWidth < 768 ? 4 : 12);
        heroCopy.style.transform = `translate3d(-50%, ${lerp(0, shiftTarget, crownT).toFixed(1)}px, 0) scale(${copyScale.toFixed(4)})`;
      }

      if (subIntro) {
        const out = 1 - smoothstep(0.22, 0.34, p);
        subIntro.style.opacity = out.toFixed(3);
        subIntro.style.transform = `translate3d(0, ${lerp(-8, 0, out).toFixed(1)}px, 0)`;
      }
      if (subOpen) {
        const openIn = smoothstep(0.32, 0.44, p);
        const openOut = 1 - smoothstep(0.62, 0.74, p);
        subOpen.style.opacity = Math.min(openIn, openOut).toFixed(3);
        subOpen.style.transform = `translate3d(0, ${lerp(10, 0, openIn).toFixed(1)}px, 0)`;
      }
      if (subTrio) {
        const trioIn = smoothstep(0.72, 0.86, p);
        subTrio.style.opacity = trioIn.toFixed(3);
        subTrio.style.transform = `translate3d(0, ${lerp(10, 0, trioIn).toFixed(1)}px, 0)`;
      }

      const steamerIn = smoothstep(0.10, 0.25, p);
      steamerLayer.style.opacity = steamerIn.toFixed(3);
      steamerLayer.style.transform = `translate3d(0, ${lerp(5, 0, easeOutCubic(steamerIn)).toFixed(2)}%, 0)`;

      const anticipation = smoothstep(0.24, 0.30, p) * (1 - smoothstep(0.30, 0.37, p));
      const liftRaw = clamp((p - 0.28) / 0.28, 0, 1);
      const lift = easeInOutCubic(liftRaw);
      const settle = easeOutCubic(clamp((p - 0.56) / 0.14, 0, 1));

      const spreadRaw = clamp((p - 0.52) / 0.32, 0, 1);
      const spread = easeInOutCubic(spreadRaw);
      const arcLift = Math.sin(spreadRaw * Math.PI);

      if (steamerWrap) {
        steamerWrap.style.transform = `translate3d(0, ${lerp(0, t.centerLiftY, spread).toFixed(1)}px, 24px) scale(${lerp(1, t.centerScale, spread).toFixed(4)})`;
      }

      const rigRotateX = lerp(4, -1.0, lift) + anticipation * 1.4;
      const rigScale = lerp(0.94, 1.02, easeOutCubic(clamp((p - 0.14) / 0.42, 0, 1)));
      rig.style.transform = `rotateX(${rigRotateX.toFixed(2)}deg) scale(${rigScale.toFixed(4)})`;
      basket.style.transform = `translate3d(0, ${(anticipation * 0.6 + lift * 1.2).toFixed(2)}%, 0)`;

      const lidLiftY = lerp(0, -45, lift) + anticipation * -1.4 - settle * 1.4;
      const lidArcX = Math.sin(liftRaw * Math.PI * 0.5) * 4.2;
      const lidRotateZ = lerp(0, -5.0, lift) - settle * 0.5;
      const lidRotateX = lerp(0, 10, lift);
      const lidScaleY = lerp(1.15, 1.02, lift);
      const lidScale = lerp(1.0, 0.96, lift);
      const lidZ = lerp(0, 44, lift);
      lid.style.transform = `translate3d(${lidArcX.toFixed(2)}%, ${lidLiftY.toFixed(2)}%, ${lidZ.toFixed(1)}px) rotateX(${lidRotateX.toFixed(2)}deg) rotateZ(${lidRotateZ.toFixed(2)}deg) scale(${lidScale.toFixed(4)}, ${(lidScale * lidScaleY).toFixed(4)})`;

      if (interiorShadow) {
        interiorShadow.style.opacity = lerp(0.76, 0.04, easeOutCubic(clamp((p - 0.28) / 0.24, 0, 1))).toFixed(3);
        interiorShadow.style.transform = `scale(${lerp(1, 1.12, lift).toFixed(3)})`;
      }
      if (tableShadow) {
        tableShadow.style.opacity = lerp(0.92, 0.72, lift).toFixed(3);
        tableShadow.style.transform = `scale(${lerp(0.98, 1.05, lift).toFixed(3)})`;
      }
      if (steam) {
        const steamIn = smoothstep(0.36, 0.56, p);
        steam.style.opacity = steamIn.toFixed(3);
        steam.style.transform = `translate3d(0, ${lerp(10, -4, steamIn).toFixed(2)}%, 0)`;
      }

      const sideOpacity = smoothstep(0.51, 0.61, p);
      const sideScale = lerp(0.56, t.sideFinalScale, spread);
      const sideZ = lerp(-140, 0, spread);
      const sideY = lerp(6, t.sideOffsetYpx, spread) + arcLift * t.arcLiftYpx;
      const sideTilt = arcLift * 2.4;

      if (dishLeft) {
        dishLeft.style.opacity = sideOpacity.toFixed(3);
        dishLeft.style.transform = `translate3d(calc(-50% + ${(-t.sideOffsetXpx * spread).toFixed(1)}px), ${sideY.toFixed(1)}px, ${sideZ.toFixed(1)}px) rotateZ(${(-sideTilt).toFixed(2)}deg) scale(${sideScale.toFixed(4)})`;
      }
      if (dishRight) {
        dishRight.style.opacity = sideOpacity.toFixed(3);
        dishRight.style.transform = `translate3d(calc(-50% + ${(t.sideOffsetXpx * spread).toFixed(1)}px), ${sideY.toFixed(1)}px, ${sideZ.toFixed(1)}px) rotateZ(${sideTilt.toFixed(2)}deg) scale(${sideScale.toFixed(4)})`;
      }

      const labelIn = smoothstep(0.78, 0.92, p);
      const labelShiftY = lerp(8, 0, easeOutCubic(labelIn));
      if (labelLeft) {
        labelLeft.style.opacity = labelIn.toFixed(3);
        labelLeft.style.transform = `translate3d(0, ${labelShiftY.toFixed(1)}px, 0)`;
      }
      if (labelRight) {
        labelRight.style.opacity = labelIn.toFixed(3);
        labelRight.style.transform = `translate3d(0, ${labelShiftY.toFixed(1)}px, 0)`;
      }
      if (labelCenter) {
        labelCenter.style.opacity = labelIn.toFixed(3);
        labelCenter.style.transform = `translate3d(-50%, ${labelShiftY.toFixed(1)}px, 0)`;
      }
    }

    function clearInlineTransforms() {
      [
        photoLayer, studioGlow, heroCopy, subIntro, subOpen, subTrio,
        heroCta, scrollCue, steamerLayer, steamerWrap, rig, basket, lid,
        interiorShadow, tableShadow, steam, dishLeft, dishRight,
        labelLeft, labelRight, labelCenter
      ].forEach((el) => {
        if (el) {
          el.style.transform = "";
          el.style.opacity = "";
          el.style.pointerEvents = "";
        }
      });
    }

    function update() {
      rafId = null;
      if (prefersReducedMotion.matches) {
        clearInlineTransforms();
        return;
      }
      const rect = hero.getBoundingClientRect();
      const scrollDistance = rect.height - window.innerHeight;
      if (scrollDistance <= 0) {
        applyProgress(0);
        return;
      }
      applyProgress(-rect.top / scrollDistance);
    }

    function schedule() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    if (typeof prefersReducedMotion.addEventListener === "function") {
      prefersReducedMotion.addEventListener("change", update);
    }
  }

  /* ------------------------------------------------------------------------
     Editorial Lightbox Modal (safe textContent rendering)
     ------------------------------------------------------------------------ */
  function initLightbox(galleryItems) {
    const lightbox = document.getElementById("dish-lightbox");
    const closeBtn = document.getElementById("lightbox-close");
    const imgEl = document.getElementById("lightbox-img");
    const catEl = document.getElementById("lightbox-category");
    const titleEl = document.getElementById("lightbox-title");
    const priceEl = document.getElementById("lightbox-price");
    const descEl = document.getElementById("lightbox-desc");
    const navWrap = document.getElementById("lightbox-nav");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");
    const counterEl = document.getElementById("lightbox-counter");

    if (!lightbox || !closeBtn) return { openItem: () => {}, openGallery: () => {} };

    let isOpen = false;
    let closeTimer = null;
    let lastTrigger = null;
    let activeGallery = null;
    let galleryIndex = 0;

    function renderSlide(item) {
      imgEl.src = item.image;
      imgEl.alt = item.alt || item.name;
      imgEl.width = item.width || 900;
      imgEl.height = item.height || 600;
      catEl.textContent = item.category || "";
      titleEl.textContent = item.name;
      priceEl.textContent = typeof item.price === "number" ? Service.formatPrice(item) : "";
      descEl.textContent = item.description || "";
    }

    function updateNav() {
      if (!activeGallery || activeGallery.length < 2) {
        navWrap.hidden = true;
        return;
      }
      navWrap.hidden = false;
      counterEl.textContent = `${galleryIndex + 1} / ${activeGallery.length}`;
    }

    function show(triggerEl) {
      clearTimeout(closeTimer);
      isOpen = true;
      lastTrigger = triggerEl instanceof HTMLElement ? triggerEl : document.activeElement;
      lightbox.hidden = false;
      document.body.classList.add("scroll-locked");
      requestAnimationFrame(() => {
        lightbox.classList.add("is-open");
        closeBtn.focus();
      });
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      lightbox.classList.remove("is-open");
      document.body.classList.remove("scroll-locked");
      if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
      clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        lightbox.hidden = true;
        activeGallery = null;
      }, prefersReducedMotion.matches ? 0 : 250);
    }

    function step(delta) {
      if (!activeGallery || !activeGallery.length) return;
      galleryIndex = (galleryIndex + delta + activeGallery.length) % activeGallery.length;
      renderSlide(activeGallery[galleryIndex]);
      updateNav();
    }

    closeBtn.addEventListener("click", close);
    lightbox.querySelectorAll("[data-close-lightbox]").forEach((el) => el.addEventListener("click", close));
    prevBtn.addEventListener("click", () => step(-1));
    nextBtn.addEventListener("click", () => step(1));

    document.addEventListener("keydown", (event) => {
      if (!isOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (activeGallery && event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      } else if (activeGallery && event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      }
    });

    return {
      openItem(item, triggerEl) {
        activeGallery = null;
        renderSlide(item);
        updateNav();
        show(triggerEl);
      },
      openGallery(index, triggerEl) {
        activeGallery = galleryItems;
        galleryIndex = clamp(index, 0, galleryItems.length - 1);
        renderSlide(activeGallery[galleryIndex]);
        updateNav();
        show(triggerEl);
      }
    };
  }

  /* ------------------------------------------------------------------------
     Dynamic Safe Rendering from data/menu.json
     ------------------------------------------------------------------------ */
  function renderSpecialities(items, lightbox) {
    const grid = document.getElementById("specialities-grid");
    if (!grid || !items.length) return;
    grid.textContent = "";

    const [lead, ...rest] = items;

    const leadCard = Service.createEl("article", "sig-lead is-visible");
    const leadBtn = Service.createEl("button", "gold-frame frame-ratio-32 dish-trigger");
    leadBtn.type = "button";
    leadBtn.setAttribute("aria-label", `View ${lead.name} photograph`);
    const leadImg = document.createElement("img");
    leadImg.src = lead.image;
    leadImg.alt = lead.alt;
    leadImg.width = lead.width;
    leadImg.height = lead.height;
    leadImg.loading = "lazy";
    leadImg.decoding = "async";
    leadBtn.appendChild(leadImg);
    leadBtn.addEventListener("click", () => lightbox.openItem(lead, leadBtn));

    const leadBody = Service.createEl("div", "sig-lead-body");
    const leadRow = Service.createEl("div", "sig-title-row");
    leadRow.appendChild(Service.createEl("h3", "sig-title", lead.name));
    leadRow.appendChild(Service.createEl("span", "price-tag", Service.formatPrice(lead)));
    leadBody.appendChild(leadRow);
    leadBody.appendChild(
      Service.createEl("p", "sig-copy", `${lead.description} — finished with sliced red onion, fresh coriander, and house chutney.`)
    );
    leadCard.appendChild(leadBtn);
    leadCard.appendChild(leadBody);
    grid.appendChild(leadCard);

    const stack = Service.createEl("div", "sig-stack");
    rest.forEach((item) => {
      const card = Service.createEl("article", "sig-item is-visible");
      const btn = Service.createEl("button", "gold-frame frame-ratio-32 dish-trigger");
      btn.type = "button";
      btn.setAttribute("aria-label", `View ${item.name} photograph`);
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.alt;
      img.width = item.width;
      img.height = item.height;
      img.loading = "lazy";
      img.decoding = "async";
      btn.appendChild(img);
      btn.addEventListener("click", () => lightbox.openItem(item, btn));

      const body = Service.createEl("div", "sig-item-body");
      const row = Service.createEl("div", "sig-title-row");
      row.appendChild(Service.createEl("h3", "sig-title-sm", item.name));
      row.appendChild(Service.createEl("span", "price-tag", Service.formatPrice(item)));
      body.appendChild(row);
      body.appendChild(Service.createEl("p", "sig-copy", item.description));
      card.appendChild(btn);
      card.appendChild(body);
      stack.appendChild(card);
    });
    grid.appendChild(stack);
  }

  function createDishElement(item, lightbox, isClone, getWasDragged) {
    const li = Service.createEl("li", "marquee-item");
    const article = Service.createEl("article", "dish");
    const photoWrap = Service.createEl("div", "dish-photo-wrap");

    const photoBtn = Service.createEl("button", "gold-frame frame-ratio-43 dish-photo-btn");
    photoBtn.type = "button";
    if (isClone) {
      photoBtn.tabIndex = -1;
      photoBtn.setAttribute("aria-hidden", "true");
    } else {
      photoBtn.setAttribute("aria-label", `View ${item.name} photograph`);
    }

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = isClone ? "" : item.alt;
    img.width = item.width;
    img.height = item.height;
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    photoBtn.appendChild(img);
    photoBtn.addEventListener("click", (e) => {
      if (getWasDragged()) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      lightbox.openItem(item, photoBtn);
    });
    photoWrap.appendChild(photoBtn);

    if (item.garnishOverlay && item.id !== "tandoori-chicken" && item.id !== "chocolate") {
      const overlay = Service.createEl("img", "photo-garnish-frame");
      overlay.src = item.garnishOverlay;
      overlay.alt = "";
      overlay.width = 1536;
      overlay.height = 1024;
      overlay.loading = "lazy";
      overlay.decoding = "async";
      overlay.draggable = false;
      overlay.dataset.variant = String((item.displayOrder || 0) % 3);
      overlay.setAttribute("aria-hidden", "true");
      photoWrap.appendChild(overlay);
    }

    const meta = Service.createEl("div", "dish-meta");
    const row = Service.createEl("div", "dish-row");
    row.appendChild(Service.createEl(isClone ? "p" : "h4", "dish-name", item.name));
    row.appendChild(Service.createEl("span", "dish-price", Service.formatPrice(item)));
    meta.appendChild(row);
    meta.appendChild(Service.createEl("p", "dish-desc", item.description));
    const dietText = Service.formatDiet(item.diet);
    if (dietText) {
      meta.appendChild(Service.createEl("span", "dish-diet" + (item.diet === "non-veg" ? " is-nonveg" : ""), dietText));
    }

    article.appendChild(photoWrap);
    article.appendChild(meta);
    li.appendChild(article);
    return li;
  }

  function buildCategoryMarquee(chapterMeta, items, direction, lightbox, statusEl) {
    const chapter = Service.createEl("section", "menu-chapter");
    chapter.dataset.marqueeChapter = chapterMeta.id;
    chapter.dataset.direction = direction > 0 ? "right" : "left";
    chapter.setAttribute("aria-label", chapterMeta.title);

    const headerWrap = Service.createEl("div", "container");
    const header = Service.createEl("div", "chapter-header");
    const headerLeft = Service.createEl("div", "chapter-header-left");
    headerLeft.appendChild(Service.createEl("h3", "chapter-title", chapterMeta.label));

    const toggleBtn = Service.createEl("button", "marquee-a11y-toggle", `Pause ${chapterMeta.label} marquee`);
    toggleBtn.type = "button";
    toggleBtn.setAttribute("aria-pressed", "false");
    toggleBtn.setAttribute("aria-label", `Pause ${chapterMeta.title} marquee`);

    header.appendChild(headerLeft);
    header.appendChild(toggleBtn);
    headerWrap.appendChild(header);
    chapter.appendChild(headerWrap);

    const viewport = Service.createEl("div", "marquee-viewport");
    viewport.tabIndex = 0;
    viewport.setAttribute("role", "region");
    viewport.setAttribute("aria-label", `${chapterMeta.title} scrolling showcase. Use left and right arrow keys to nudge.`);

    const track = Service.createEl("div", "marquee-track");
    let dragMoved = false;
    const getWasDragged = () => dragMoved;

    const primaryGroup = Service.createEl("ul", "marquee-group");
    primaryGroup.setAttribute("data-marquee-primary", "true");
    items.forEach((d) => primaryGroup.appendChild(createDishElement(d, lightbox, false, getWasDragged)));
    track.appendChild(primaryGroup);

    viewport.appendChild(track);
    chapter.appendChild(viewport);

    const actionWrap = Service.createEl("div", "container");
    const actionRow = Service.createEl("div", "chapter-action-row");
    const sauceVariant = chapterMeta.id === "veg" ? "sauce-button--green" : "sauce-button--mayo";
    const btn = Service.createEl(
      "a",
      `chapter-book-btn sauce-button sauce-button--compact ${sauceVariant}`,
      chapterMeta.cta || `View All ${chapterMeta.label} Momos`
    );
    btn.href = `menu.html?chapter=${chapterMeta.id}`;
    actionRow.appendChild(btn);
    actionWrap.appendChild(actionRow);
    chapter.appendChild(actionWrap);

    const SPEED_PX_PER_SEC = direction > 0 ? 28 : 32;
    let loopWidth = 0;
    let offset = 0;
    let lastTime = 0;
    let userPaused = false;
    let hoverPaused = false;
    let focusPaused = false;
    let touchPaused = false;
    let isDragging = false;
    let pointerId = null;
    let dragStartX = 0;
    let dragStartOffset = 0;
    let resumeTimer = null;
    let rafId = null;
    let cloneGroups = [];

    const isPaused = () =>
      prefersReducedMotion.matches || userPaused || hoverPaused || focusPaused || touchPaused || isDragging;

    function normalizeOffset(val) {
      if (loopWidth <= 0) return 0;
      return ((val % loopWidth) + loopWidth) % loopWidth;
    }

    function applyTransform() {
      if (prefersReducedMotion.matches) {
        track.style.transform = "";
        return;
      }
      offset = normalizeOffset(offset);
      track.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
    }

    function ensureClones() {
      // Where all 3 classic dishes fit cleanly on desktop (>=1200px), display a
      // balanced static editorial row instead of redundant looping duplicates.
      const useStaticRow = prefersReducedMotion.matches || (window.innerWidth >= 1200 && items.length <= 3);
      if (useStaticRow) {
        viewport.classList.add("is-static");
        cloneGroups.forEach((g) => g.remove());
        cloneGroups = [];
        loopWidth = 0;
        offset = 0;
        track.style.transform = "";
        return;
      }
      viewport.classList.remove("is-static");
      const baseRect = primaryGroup.getBoundingClientRect();
      if (baseRect.width < 10) return;
      loopWidth = baseRect.width;

      const targetClones = Math.max(2, Math.ceil((viewport.clientWidth + loopWidth) / loopWidth));
      while (cloneGroups.length < targetClones) {
        const clone = Service.createEl("ul", "marquee-group");
        clone.setAttribute("aria-hidden", "true");
        items.forEach((d) => clone.appendChild(createDishElement(d, lightbox, true, getWasDragged)));
        track.appendChild(clone);
        cloneGroups.push(clone);
      }
      while (cloneGroups.length > targetClones) cloneGroups.pop().remove();
      applyTransform();
    }

    function updateToggleUi() {
      toggleBtn.setAttribute("aria-pressed", String(userPaused));
      toggleBtn.setAttribute(
        "aria-label",
        userPaused ? `Play ${chapterMeta.title} marquee` : `Pause ${chapterMeta.title} marquee`
      );
      toggleBtn.textContent = userPaused
        ? `Play ${chapterMeta.label} marquee`
        : `Pause ${chapterMeta.label} marquee`;
      if (statusEl) {
        statusEl.textContent = userPaused
          ? `${chapterMeta.title} marquee paused.`
          : `${chapterMeta.title} marquee playing.`;
      }
    }

    toggleBtn.addEventListener("click", () => {
      userPaused = !userPaused;
      updateToggleUi();
    });

    viewport.addEventListener("mouseenter", () => { hoverPaused = true; });
    viewport.addEventListener("mouseleave", () => { hoverPaused = false; });
    viewport.addEventListener("focusin", () => { focusPaused = true; });
    viewport.addEventListener("focusout", () => {
      window.setTimeout(() => {
        if (!viewport.contains(document.activeElement)) focusPaused = false;
      }, 0);
    });

    viewport.addEventListener("pointerdown", (e) => {
      if (prefersReducedMotion.matches) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      clearTimeout(resumeTimer);
      isDragging = true;
      dragMoved = false;
      pointerId = e.pointerId;
      dragStartX = e.clientX;
      dragStartOffset = offset;
      if (e.pointerType === "touch") touchPaused = true;
      viewport.classList.add("is-dragging");
      try { viewport.setPointerCapture(pointerId); } catch {}
    });

    viewport.addEventListener("pointermove", (e) => {
      if (!isDragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) dragMoved = true;
      offset = dragStartOffset - dx;
      applyTransform();
    });

    function endDrag(e) {
      if (!isDragging || (e && e.pointerId !== pointerId)) return;
      isDragging = false;
      viewport.classList.remove("is-dragging");
      if (pointerId !== null) {
        try { viewport.releasePointerCapture(pointerId); } catch {}
        pointerId = null;
      }
      if (dragMoved) window.setTimeout(() => { dragMoved = false; }, 60);
      if (touchPaused) {
        clearTimeout(resumeTimer);
        resumeTimer = window.setTimeout(() => { touchPaused = false; }, 2400);
      }
    }

    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);

    viewport.addEventListener("keydown", (e) => {
      if (prefersReducedMotion.matches) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        offset += 180;
        applyTransform();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        offset -= 180;
        applyTransform();
      } else if (e.key === " " && e.target === viewport) {
        e.preventDefault();
        userPaused = !userPaused;
        updateToggleUi();
      }
    });

    function tick(now) {
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      if (!isPaused() && loopWidth > 0) {
        offset += (direction > 0 ? -SPEED_PX_PER_SEC : SPEED_PX_PER_SEC) * dt;
        applyTransform();
      }
      rafId = window.requestAnimationFrame(tick);
    }

    chapter._marquee = {
      refresh: () => ensureClones(),
      setInitialOffset: () => {
        if (direction > 0 && loopWidth > 0 && offset === 0) {
          offset = loopWidth;
          applyTransform();
        }
      }
    };

    window.requestAnimationFrame(() => {
      ensureClones();
      chapter._marquee.setInitialOffset();
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    });

    if ("IntersectionObserver" in window) {
      const preloadObs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            chapter.querySelectorAll("img").forEach((im) => { im.loading = "eager"; });
            preloadObs.disconnect();
          }
        },
        { rootMargin: "320px 0px" }
      );
      preloadObs.observe(chapter);
    }

    return chapter;
  }

  function renderStylesIndex(fusionChapters) {
    const grid = document.getElementById("styles-grid");
    const noteEl = document.getElementById("styles-index-note");
    if (noteEl && fusionChapters.length) {
      const totalFusion = fusionChapters.reduce((sum, fc) => sum + Service.getDishesByCategory(fc.id).length, 0);
      noteEl.textContent = `${fusionChapters.length} fusion chapters inside the menu book (${totalFusion} preparations total).`;
    }
    if (!grid || !fusionChapters.length) return;
    grid.textContent = "";
    fusionChapters.forEach((fc, idx) => {
      const li = Service.createEl("li", idx < 3 ? "style-plate style-plate-lead" : "style-plate");
      const a = Service.createEl("a", "style-plate-link");
      a.href = `menu.html?chapter=${fc.id}`;

      const media = Service.createEl("span", "style-plate-media");
      const img = document.createElement("img");
      img.src = fc.previewImage;
      img.alt = fc.previewAlt || fc.title;
      img.width = 504;
      img.height = 378;
      img.loading = "lazy";
      img.decoding = "async";
      media.appendChild(img);

      const body = Service.createEl("span", "style-plate-body");
      body.appendChild(Service.createEl("span", "style-plate-title", fc.title));
      const count = Service.getDishesByCategory(fc.id).length;
      const meta = Service.createEl("span", "style-plate-meta", `${count} plates `);
      const arrow = Service.createEl("span", "", "\u2192");
      arrow.setAttribute("aria-hidden", "true");
      meta.appendChild(arrow);
      body.appendChild(meta);

      a.appendChild(media);
      a.appendChild(body);
      li.appendChild(a);
      grid.appendChild(li);
    });
  }

  function renderContactPillars(contactItems) {
    const ledger = document.getElementById("contact-ledger");
    if (!ledger || !contactItems.length) return;
    ledger.textContent = "";
    contactItems.forEach((entry) => {
      const col = Service.createEl("div", "contact-pillar");
      col.appendChild(Service.createEl("h3", "contact-pillar-title", entry.label));
      col.appendChild(Service.createEl("p", "contact-pillar-copy", entry.value));
      ledger.appendChild(col);
    });
  }

  function initReveals() {
    const targets = Array.from(document.querySelectorAll("[data-reveal], [data-reveal-group]"));
    if (!targets.length) return;
    if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -24px 0px" }
    );
    targets.forEach((el) => observer.observe(el));
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeader();
    initMobileDrawer();
    initHeroSteamerScroll();
    initReveals();

    const canvas = document.getElementById("menu-canvas");
    const statusEl = document.getElementById("menu-status");

    Service.load()
      .then(() => {
        const lightbox = initLightbox(Service.getGallery());
        renderSpecialities(Service.getSpecialities(), lightbox);
        renderStylesIndex(Service.getFusionChapters());
        renderContactPillars(Service.getContact());

        document.querySelectorAll("[data-gallery-index]").forEach((btn) => {
          btn.addEventListener("click", () => {
            lightbox.openGallery(Number(btn.dataset.galleryIndex) || 0, btn);
          });
        });

        if (canvas) {
          const marquees = [];
          canvas.textContent = "";
          Service.getClassicChapters().forEach((ch, idx) => {
            const items = Service.getDishesByCategory(ch.id);
            if (items.length) {
              const direction = idx % 2 === 1 ? 1 : -1;
              const m = buildCategoryMarquee(ch, items, direction, lightbox, statusEl);
              marquees.push(m);
              canvas.appendChild(m);
            }
          });

          let resizeTimer = null;
          window.addEventListener("resize", () => {
            clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(() => {
              marquees.forEach((m) => m._marquee && m._marquee.refresh());
            }, 150);
          });

          if (typeof prefersReducedMotion.addEventListener === "function") {
            prefersReducedMotion.addEventListener("change", () => {
              marquees.forEach((m) => m._marquee && m._marquee.refresh());
            });
          }
        }

        if (window.MomoSauceButtons && typeof window.MomoSauceButtons.refresh === "function") {
          window.MomoSauceButtons.refresh();
        }
      })
      .catch((err) => {
        Service.showLoadError(canvas || document.getElementById("specialities-grid"), err);
      });
  });
})();
