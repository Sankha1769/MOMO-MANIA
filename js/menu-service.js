/* ==========================================================================
   Momo Mania — Centralized JSON Menu Service
   Fetches, validates, and caches data/menu.json in memory.
   Provides reusable category/dish lookups and safe DOM text helpers.
   Note: Opening HTML via file:// may block fetch(); serve over HTTP locally.
   ========================================================================== */

(function (global) {
  "use strict";

  const DATA_URL = "data/menu.json";
  let cache = null;
  let inflight = null;

  function isNonEmptyString(val) {
    return typeof val === "string" && val.trim().length > 0;
  }

  function validateMenuData(data) {
    if (!data || typeof data !== "object") {
      throw new Error("Menu data is not a valid JSON object.");
    }
    if (!Array.isArray(data.categories) || data.categories.length === 0) {
      throw new Error("Menu data is missing a non-empty categories array.");
    }
    if (!Array.isArray(data.dishes) || data.dishes.length === 0) {
      throw new Error("Menu data is missing a non-empty dishes array.");
    }

    const catIds = new Set();
    data.categories.forEach((cat) => {
      if (!isNonEmptyString(cat.id) || !isNonEmptyString(cat.title)) {
        throw new Error(`Invalid category entry: ${JSON.stringify(cat.id)}`);
      }
      if (catIds.has(cat.id)) {
        throw new Error(`Duplicate category id: ${cat.id}`);
      }
      catIds.add(cat.id);
    });

    const dishIds = new Set();
    data.dishes.forEach((dish) => {
      if (!isNonEmptyString(dish.id) || !isNonEmptyString(dish.name) || !isNonEmptyString(dish.image)) {
        throw new Error(`Invalid dish entry: ${JSON.stringify(dish.id)}`);
      }
      if (dishIds.has(dish.id)) {
        throw new Error(`Duplicate dish id: ${dish.id}`);
      }
      if (!catIds.has(dish.categoryId)) {
        throw new Error(`Dish "${dish.id}" references unknown categoryId "${dish.categoryId}".`);
      }
      if (dish.price !== null && (typeof dish.price !== "number" || Number.isNaN(dish.price) || dish.price < 0)) {
        throw new Error(`Dish "${dish.id}" has invalid price: ${dish.price}`);
      }
      if (dish.diet !== null && dish.diet !== "veg" && dish.diet !== "non-veg") {
        throw new Error(`Dish "${dish.id}" has invalid diet tag: ${dish.diet}`);
      }
      dishIds.add(dish.id);
    });

    return data;
  }

  function sortByOrder(list) {
    return list.slice().sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }

  function load() {
    if (cache) return Promise.resolve(cache);
    if (inflight) return inflight;

    inflight = fetch(DATA_URL, { headers: { Accept: "application/json" } })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} while loading ${DATA_URL}`);
        }
        return res.json();
      })
      .then((raw) => {
        cache = validateMenuData(raw);
        return cache;
      })
      .catch((err) => {
        inflight = null;
        throw err;
      });

    return inflight;
  }

  function ensureLoaded() {
    if (!cache) throw new Error("Menu data has not been loaded yet.");
    return cache;
  }

  function formatDiet(diet) {
    if (diet === "veg") return "Veg";
    if (diet === "non-veg") return "Non-veg";
    return "";
  }

  function formatPrice(dish) {
    if (!dish || typeof dish.price !== "number") return "";
    const symbol = (cache && cache.currencySymbol) || "\u20B9";
    return `${symbol}${dish.price}`;
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === "string") el.textContent = text;
    return el;
  }

  function showLoadError(container, err) {
    if (!container) return;
    container.textContent = "";
    const box = createEl("div", "menu-error-state");
    box.setAttribute("role", "alert");
    const heading = createEl("p", "menu-error-title", "Menu could not be loaded.");
    const isFileProto = window.location.protocol === "file:";
    const msg = createEl(
      "p",
      "menu-error-copy",
      isFileProto
        ? "Open this site through a local HTTP server (for example: python -m http.server 8080) so data/menu.json can load."
        : "Please refresh the page to try again."
    );
    box.appendChild(heading);
    box.appendChild(msg);
    container.appendChild(box);
    if (err && typeof console !== "undefined") {
      console.error("[MomoMenuService]", err);
    }
  }

  global.MomoMenuService = {
    load,
    getData: () => ensureLoaded(),
    getBrand: () => ensureLoaded().brand || { name: "Momo Mania" },
    getCategories: () => sortByOrder(ensureLoaded().categories),
    getClassicChapters: () => sortByOrder(ensureLoaded().categories.filter((c) => c.group === "classic")),
    getFusionChapters: () => sortByOrder(ensureLoaded().categories.filter((c) => c.group === "fusion")),
    getAllDishes: () => sortByOrder(ensureLoaded().dishes.filter((d) => d.available !== false)),
    getDishesByCategory: (categoryId) =>
      sortByOrder(ensureLoaded().dishes.filter((d) => d.categoryId === categoryId && d.available !== false)),
    getDishById: (id) => ensureLoaded().dishes.find((d) => d.id === id) || null,
    getFeaturedDishes: () =>
      sortByOrder(ensureLoaded().dishes.filter((d) => d.featured && d.available !== false)),
    getAdditionalVarieties: () =>
      sortByOrder(ensureLoaded().dishes.filter((d) => d.categoryId === "additional" && d.available !== false)),
    getSpecialities: () => sortByOrder(ensureLoaded().specialities || []),
    getGallery: () => ensureLoaded().gallery || [],
    getContact: () => ensureLoaded().contact || [],
    formatDiet,
    formatPrice,
    createEl,
    showLoadError
  };
})(window);
