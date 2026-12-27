/* ==========================================================================
   Momo Mania — Custom Cycling Momo Cursor
   Transitions every ~3.2s: Steamed -> Fried -> Pan-Fried -> Gandhoraj
   Also lets users see the crisp momo variety right beneath the pointer.
   ========================================================================== */

(function () {
  "use strict";

  const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!fineMq.matches || reducedMq.matches) return;

  const CYCLE_MS = 3200;
  const LABEL_SHOW_MS = 1350;

  const STAGES = [
    {
      id: "steamed",
      label: "Steamed",
      svg: `<svg viewBox="0 0 40 40" width="36" height="36" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="mc-steam" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stop-color="#FFF8EC"/>
            <stop offset="58%" stop-color="#EFE0C6"/>
            <stop offset="100%" stop-color="#C8B08E"/>
          </radialGradient>
        </defs>
        <path d="M20 7 C25 11, 32 14, 34 22 C36 28, 30 33, 20 33 C10 33, 4 28, 6 22 C8 14, 15 11, 20 7Z" fill="url(#mc-steam)" stroke="#8F7556" stroke-width="0.9"/>
        <path d="M20 8 C19 15, 16 20, 12 26" stroke="#B79B78" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
        <path d="M20 8 C20 15, 20 21, 20 27" stroke="#B79B78" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
        <path d="M20 8 C21 15, 24 20, 28 26" stroke="#B79B78" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
        <path d="M20 8 C17 13, 13 17, 9 22" stroke="#C6AD8C" stroke-width="0.8" stroke-linecap="round" opacity="0.7"/>
        <path d="M20 8 C23 13, 27 17, 31 22" stroke="#C6AD8C" stroke-width="0.8" stroke-linecap="round" opacity="0.7"/>
        <ellipse cx="20" cy="8.5" rx="2.6" ry="1.6" fill="#EBD8BA" stroke="#9B8060" stroke-width="0.7"/>
      </svg>`
    },
    {
      id: "fried",
      label: "Fried",
      svg: `<svg viewBox="0 0 40 40" width="36" height="36" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="mc-fried" cx="38%" cy="30%" r="68%">
            <stop offset="0%" stop-color="#F2C066"/>
            <stop offset="56%" stop-color="#C97F2A"/>
            <stop offset="100%" stop-color="#874814"/>
          </radialGradient>
        </defs>
        <path d="M20 7 C25 11, 32 14, 34 22 C36 28, 30 33, 20 33 C10 33, 4 28, 6 22 C8 14, 15 11, 20 7Z" fill="url(#mc-fried)" stroke="#5C2F0B" stroke-width="0.9"/>
        <path d="M20 8 C19 15, 16 20, 12 26" stroke="#7A4111" stroke-width="1.1" stroke-linecap="round" opacity="0.72"/>
        <path d="M20 8 C20 15, 20 21, 20 27" stroke="#7A4111" stroke-width="1.1" stroke-linecap="round" opacity="0.72"/>
        <path d="M20 8 C21 15, 24 20, 28 26" stroke="#7A4111" stroke-width="1.1" stroke-linecap="round" opacity="0.72"/>
        <circle cx="14" cy="21" r="1.1" fill="#FCE09A" opacity="0.65"/>
        <circle cx="25" cy="19" r="1" fill="#FCE09A" opacity="0.6"/>
        <circle cx="22" cy="27" r="1" fill="#6E360A" opacity="0.45"/>
        <ellipse cx="20" cy="8.5" rx="2.7" ry="1.6" fill="#E3A54A" stroke="#6E3A0E" stroke-width="0.7"/>
      </svg>`
    },
    {
      id: "pan-fried",
      label: "Pan-fried",
      svg: `<svg viewBox="0 0 40 40" width="36" height="36" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="mc-pan" cx="38%" cy="28%" r="66%">
            <stop offset="0%" stop-color="#F6D59A"/>
            <stop offset="52%" stop-color="#C86D2E"/>
            <stop offset="100%" stop-color="#7B2216"/>
          </radialGradient>
        </defs>
        <ellipse cx="20" cy="30.5" rx="14.5" ry="4.5" fill="#7D2016" opacity="0.92"/>
        <path d="M20 7 C25 11, 32 14, 34 22 C36 28, 30 32.5, 20 32.5 C10 32.5, 4 28, 6 22 C8 14, 15 11, 20 7Z" fill="url(#mc-pan)" stroke="#4E160D" stroke-width="0.9"/>
        <path d="M9 28.5 C14 31.2, 26 31.2, 31 28.5" stroke="#4D1A0E" stroke-width="1.6" stroke-linecap="round" opacity="0.82"/>
        <path d="M20 8 C19 15, 16 20, 12 25.5" stroke="#692612" stroke-width="1.0" stroke-linecap="round" opacity="0.65"/>
        <path d="M20 8 C20 15, 20 21, 20 26.5" stroke="#692612" stroke-width="1.0" stroke-linecap="round" opacity="0.65"/>
        <path d="M20 8 C21 15, 24 20, 28 25.5" stroke="#692612" stroke-width="1.0" stroke-linecap="round" opacity="0.65"/>
        <path d="M12 24 C15 26, 20 27, 26 24" stroke="#B4331F" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/>
        <circle cx="16" cy="21" r="0.85" fill="#FBE8B8"/>
        <circle cx="24" cy="22" r="0.85" fill="#FBE8B8"/>
        <circle cx="21" cy="25.5" r="0.7" fill="#6BB54E"/>
        <ellipse cx="20" cy="8.5" rx="2.6" ry="1.6" fill="#E8B974" stroke="#6B2B14" stroke-width="0.7"/>
      </svg>`
    },
    {
      id: "gandhoraj",
      label: "Gandhoraj",
      svg: `<svg viewBox="0 0 40 40" width="36" height="36" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="mc-gandh" cx="38%" cy="32%" r="66%">
            <stop offset="0%" stop-color="#F6F7E8"/>
            <stop offset="56%" stop-color="#DDE7C1"/>
            <stop offset="100%" stop-color="#9EB77C"/>
          </radialGradient>
        </defs>
        <path d="M20 7 C25 11, 32 14, 34 22 C36 28, 30 33, 20 33 C10 33, 4 28, 6 22 C8 14, 15 11, 20 7Z" fill="url(#mc-gandh)" stroke="#556B3D" stroke-width="0.9"/>
        <path d="M20 8 C19 15, 16 20, 12 26" stroke="#7D965B" stroke-width="1" stroke-linecap="round" opacity="0.78"/>
        <path d="M20 8 C20 15, 20 21, 20 27" stroke="#7D965B" stroke-width="1" stroke-linecap="round" opacity="0.78"/>
        <path d="M20 8 C21 15, 24 20, 28 26" stroke="#7D965B" stroke-width="1" stroke-linecap="round" opacity="0.78"/>
        <circle cx="15" cy="18" r="1.05" fill="#4D8C2B"/>
        <circle cx="24" cy="17" r="0.95" fill="#5EA333"/>
        <circle cx="20" cy="23" r="1.15" fill="#3D7820"/>
        <circle cx="26" cy="24" r="0.9" fill="#6BB53B"/>
        <circle cx="13" cy="25" r="0.85" fill="#5EA333"/>
        <path d="M26 26 C30 25, 34 27, 34 31 C30 32, 26 30, 26 26Z" fill="#77B938" stroke="#3E6E19" stroke-width="0.7"/>
        <ellipse cx="20" cy="8.5" rx="2.6" ry="1.6" fill="#DCE8BF" stroke="#5F7842" stroke-width="0.7"/>
      </svg>`
    }
  ];

  const cursor = document.createElement("div");
  cursor.className = "momo-cursor";
  cursor.setAttribute("aria-hidden", "true");

  const shell = document.createElement("div");
  shell.className = "momo-cursor-shell";
  const ring = document.createElement("span");
  ring.className = "momo-cursor-ring";
  shell.appendChild(ring);

  const stageEls = STAGES.map((st, idx) => {
    const el = document.createElement("span");
    el.className = "momo-cursor-stage" + (idx === 0 ? " is-active" : "");
    el.dataset.stage = st.id;
    el.innerHTML = st.svg;
    shell.appendChild(el);
    return el;
  });

  const dot = document.createElement("span");
  dot.className = "momo-cursor-dot";

  const labelEl = document.createElement("span");
  labelEl.className = "momo-cursor-label";
  labelEl.textContent = STAGES[0].label;

  cursor.appendChild(shell);
  cursor.appendChild(dot);
  cursor.appendChild(labelEl);

  let targetX = -100;
  let targetY = -100;
  let curX = -100;
  let curY = -100;
  let visible = false;
  let rafId = null;
  let activeIdx = 0;
  let cycleTimer = null;
  let labelTimer = null;

  function showLabelBrief(text) {
    labelEl.textContent = text;
    labelEl.classList.add("is-shown");
    clearTimeout(labelTimer);
    labelTimer = window.setTimeout(() => {
      labelEl.classList.remove("is-shown");
    }, LABEL_SHOW_MS);
  }

  function advanceStage() {
    if (document.hidden || !visible) return;
    stageEls[activeIdx].classList.remove("is-active");
    activeIdx = (activeIdx + 1) % STAGES.length;
    stageEls[activeIdx].classList.add("is-active");
    showLabelBrief(STAGES[activeIdx].label);
  }

  function startCycle() {
    if (cycleTimer !== null) return;
    cycleTimer = window.setInterval(advanceStage, CYCLE_MS);
  }

  function stopCycle() {
    clearInterval(cycleTimer);
    cycleTimer = null;
  }

  function tick() {
    curX += (targetX - curX) * 0.45;
    curY += (targetY - curY) * 0.45;
    cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
    if (Math.abs(targetX - curX) > 0.25 || Math.abs(targetY - curY) > 0.25) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      curX = targetX;
      curY = targetY;
      cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
      rafId = null;
    }
  }

  function isInteractiveTarget(el) {
    return !!(el && el.closest && el.closest("a, button, select, [role='button'], .marquee-viewport"));
  }

  function isTextTarget(el) {
    return !!(el && el.closest && el.closest("input[type='search'], input[type='text'], textarea"));
  }

  function init() {
    document.body.classList.add("has-momo-cursor");
    document.body.appendChild(cursor);

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        curX = targetX;
        curY = targetY;
        visible = true;
        cursor.classList.add("is-visible");
        showLabelBrief(STAGES[activeIdx].label);
        startCycle();
      }
      cursor.classList.toggle("is-interactive", isInteractiveTarget(e.target));
      cursor.classList.toggle("is-text", isTextTarget(e.target));
      if (rafId === null) rafId = window.requestAnimationFrame(tick);
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      visible = false;
      cursor.classList.remove("is-visible");
      stopCycle();
    });

    window.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      cursor.classList.add("is-pressed");
    }, { passive: true });

    window.addEventListener("pointerup", () => {
      cursor.classList.remove("is-pressed");
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopCycle();
      else if (visible) startCycle();
    });

    const handleChange = () => {
      if (!fineMq.matches || reducedMq.matches) {
        document.body.classList.remove("has-momo-cursor");
        cursor.remove();
        stopCycle();
      }
    };
    if (typeof fineMq.addEventListener === "function") fineMq.addEventListener("change", handleChange);
    if (typeof reducedMq.addEventListener === "function") reducedMq.addEventListener("change", handleChange);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
