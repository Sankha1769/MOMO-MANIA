/* ==========================================================================
   Momo Mania — Magnetic Liquid-Sauce Physics Engine
   Organic 2D Canvas perimeter spring mesh with surface-tension coupling and
   real macro photographic sauce textures clipped inside each deforming body.

   - Preserves the native OS cursor (no custom cursor or trail).
   - Fine-pointer desktop only; static tap compression on touch devices.
   - Stops requestAnimationFrame automatically when every sauce settles.
   - Pauses cleanly when document.hidden is true.
   - Respects prefers-reduced-motion: reduce.
   ========================================================================== */

(function (global) {
  "use strict";

  const SAUCE_CONFIG = {
    canvasPad: 52,
    vertexCount: 52,
    cornerRadius: 6,
    neighborMargin: 12,
    settleEpsilon: 0.025,
    maxDpr: 2,
    variants: {
      mayo: {
        texture: "Assets/12_Sauces/mayo-texture.webp",
        baseColor: "#EDE0C8",
        veilTop: "rgba(255, 250, 240, 0.12)",
        veilBottom: "rgba(210, 190, 156, 0.18)",
        rimStroke: "rgba(156, 129, 92, 0.0)",
        highlightColor: "rgba(255, 252, 244, 0.34)",
        innerShadowColor: "rgba(130, 104, 72, 0.12)",
        dropShadowColor: "rgba(12, 7, 4, 0.22)",
        dropShadowBlur: 11,
        dropShadowY: 4,
        // Highest viscosity: thick, smooth creamy pull, slow controlled retraction
        attractionRadius: 132,
        maxStretch: 28,
        spreadWidth: 24,
        stiffness: 0.044,
        damping: 0.82,
        viscosity: 0.68,
        surfaceTension: 0.62,
        hoverGather: 4.2,
        clickCompress: 0.062,
        irregularity: 0.0,
        textureDrift: 0.18,
        sheenStrength: 0.22
      },
      green: {
        texture: "Assets/12_Sauces/green-chutney-texture.webp",
        baseColor: "#2D5D2F",
        veilTop: "rgba(28, 56, 26, 0.22)",
        veilBottom: "rgba(16, 36, 16, 0.38)",
        rimStroke: "rgba(198, 164, 107, 0.0)",
        highlightColor: "rgba(212, 230, 186, 0.22)",
        innerShadowColor: "rgba(12, 28, 12, 0.20)",
        dropShadowColor: "rgba(12, 10, 6, 0.24)",
        dropShadowBlur: 11,
        dropShadowY: 4,
        // Medium viscosity: slightly livelier, subtle herb-paste organic contour
        attractionRadius: 122,
        maxStretch: 25,
        spreadWidth: 21,
        stiffness: 0.080,
        damping: 0.72,
        viscosity: 0.36,
        surfaceTension: 0.46,
        hoverGather: 4.8,
        clickCompress: 0.070,
        irregularity: 0.20,
        textureDrift: 0.22,
        sheenStrength: 0.20
      },
      red: {
        texture: "Assets/12_Sauces/red-chutney-texture.webp",
        baseColor: "#80231A",
        veilTop: "rgba(88, 22, 14, 0.22)",
        veilBottom: "rgba(48, 10, 6, 0.40)",
        rimStroke: "rgba(198, 164, 107, 0.0)",
        highlightColor: "rgba(255, 204, 174, 0.30)",
        innerShadowColor: "rgba(42, 8, 5, 0.22)",
        dropShadowColor: "rgba(10, 5, 3, 0.28)",
        dropShadowBlur: 12,
        dropShadowY: 5,
        // Medium-high viscosity: richer oil highlights, controlled elastic tendril
        attractionRadius: 136,
        maxStretch: 30,
        spreadWidth: 22,
        stiffness: 0.060,
        damping: 0.76,
        viscosity: 0.50,
        surfaceTension: 0.54,
        hoverGather: 4.6,
        clickCompress: 0.068,
        irregularity: 0.08,
        textureDrift: 0.20,
        sheenStrength: 0.34
      }
    }
  };

  const finePointerMq = global.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotionMq = global.matchMedia("(prefers-reduced-motion: reduce)");

  const textureCache = new Map();
  const instances = [];
  let pointerX = -9999;
  let pointerY = -9999;
  let pointerActive = false;
  let rafId = null;
  let listenersBound = false;

  function loadTexture(src, onReady) {
    if (textureCache.has(src)) {
      const entry = textureCache.get(src);
      if (entry.loaded) onReady(entry.img);
      else entry.cbs.push(onReady);
      return;
    }
    const img = new Image();
    img.decoding = "async";
    const entry = { img, loaded: false, cbs: [onReady] };
    textureCache.set(src, entry);
    img.onload = () => {
      entry.loaded = true;
      entry.cbs.forEach((cb) => cb(img));
      entry.cbs = [];
    };
    img.src = src;
  }

  function detectVariant(el) {
    if (el.classList.contains("sauce-button--mayo")) return "mayo";
    if (el.classList.contains("sauce-button--green")) return "green";
    if (el.classList.contains("sauce-button--red")) return "red";
    return "red";
  }

  function buildRoundedRectPerimeter(w, h, r, count) {
    const cr = Math.min(r, w * 0.45, h * 0.45);
    const straightW = Math.max(0, w - 2 * cr);
    const straightH = Math.max(0, h - 2 * cr);
    const arcLen = Math.PI * cr * 0.5;
    const total = 2 * straightW + 2 * straightH + 4 * arcLen;
    const pts = [];

    for (let i = 0; i < count; i++) {
      let s = (i / count) * total;
      let x = 0;
      let y = 0;
      let nx = 0;
      let ny = -1;

      if (s < straightW) {
        x = cr + s;
        y = 0;
        nx = 0;
        ny = -1;
      } else if ((s -= straightW) < arcLen) {
        const a = -Math.PI / 2 + (s / arcLen) * (Math.PI / 2);
        x = w - cr + Math.cos(a) * cr;
        y = cr + Math.sin(a) * cr;
        nx = Math.cos(a);
        ny = Math.sin(a);
      } else if ((s -= arcLen) < straightH) {
        x = w;
        y = cr + s;
        nx = 1;
        ny = 0;
      } else if ((s -= straightH) < arcLen) {
        const a = (s / arcLen) * (Math.PI / 2);
        x = w - cr + Math.cos(a) * cr;
        y = h - cr + Math.sin(a) * cr;
        nx = Math.cos(a);
        ny = Math.sin(a);
      } else if ((s -= arcLen) < straightW) {
        x = w - cr - s;
        y = h;
        nx = 0;
        ny = 1;
      } else if ((s -= straightW) < arcLen) {
        const a = Math.PI / 2 + (s / arcLen) * (Math.PI / 2);
        x = cr + Math.cos(a) * cr;
        y = h - cr + Math.sin(a) * cr;
        nx = Math.cos(a);
        ny = Math.sin(a);
      } else if ((s -= arcLen) < straightH) {
        x = 0;
        y = h - cr - s;
        nx = -1;
        ny = 0;
      } else {
        s -= straightH;
        const a = Math.PI + (s / arcLen) * (Math.PI / 2);
        x = cr + Math.cos(a) * cr;
        y = cr + Math.sin(a) * cr;
        nx = Math.cos(a);
        ny = Math.sin(a);
      }

      pts.push({
        bx: x,
        by: y,
        nx,
        ny,
        dx: 0,
        dy: 0,
        vx: 0,
        vy: 0,
        phase: (i / count) * Math.PI * 2
      });
    }
    return pts;
  }

  function createSauceInstance(el) {
    if (el._sauceInstance) return el._sauceInstance;
    const variantKey = detectVariant(el);
    const cfg = SAUCE_CONFIG.variants[variantKey];
    const pad = SAUCE_CONFIG.canvasPad;

    // Ensure text stays crisp inside a stable span independent of liquid canvas
    if (!el.querySelector(".sauce-button__label")) {
      const label = document.createElement("span");
      label.className = "sauce-button__label";
      while (el.firstChild) label.appendChild(el.firstChild);
      el.appendChild(label);
    }

    const canvas = document.createElement("canvas");
    canvas.className = "sauce-button__canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.left = `${-pad}px`;
    canvas.style.top = `${-pad}px`;
    el.insertBefore(canvas, el.firstChild);

    const ctx = canvas.getContext("2d");
    const inst = {
      el,
      variantKey,
      cfg,
      canvas,
      ctx,
      pad,
      rect: { left: 0, top: 0, width: 0, height: 0 },
      points: [],
      img: null,
      patternCanvas: null,
      isHovering: false,
      isPressed: false,
      pressEnergy: 0,
      driftX: 0,
      driftY: 0,
      sheenX: 0.5,
      sheenY: 0.25,
      energy: 0,
      time: 0,
      needsDraw: true
    };

    function measure() {
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) return false;
      const dpr = Math.min(global.devicePixelRatio || 1, SAUCE_CONFIG.maxDpr);
      const cw = Math.ceil(r.width + pad * 2);
      const ch = Math.ceil(r.height + pad * 2);

      inst.rect = { left: r.left, top: r.top, width: r.width, height: r.height };

      if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) {
        canvas.width = cw * dpr;
        canvas.height = ch * dpr;
        canvas.style.width = `${cw}px`;
        canvas.style.height = `${ch}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (inst.points.length === 0 || Math.abs(inst._pw - r.width) > 1 || Math.abs(inst._ph - r.height) > 1) {
        inst._pw = r.width;
        inst._ph = r.height;
        inst.points = buildRoundedRectPerimeter(r.width, r.height, SAUCE_CONFIG.cornerRadius, SAUCE_CONFIG.vertexCount);
      }
      inst.needsDraw = true;
      return true;
    }

    function onPressStart() {
      inst.isPressed = true;
      inst.pressEnergy = 1;
      kickLoop();
    }

    function onPressEnd() {
      inst.isPressed = false;
      kickLoop();
    }

    el.addEventListener("pointerdown", onPressStart);
    el.addEventListener("pointerup", onPressEnd);
    el.addEventListener("pointercancel", onPressEnd);
    el.addEventListener("pointerleave", () => {
      inst.isPressed = false;
    });

    loadTexture(cfg.texture, (img) => {
      inst.img = img;
      if (measure()) {
        el.classList.add("is-liquid-ready");
        renderInstance(inst);
      }
    });

    inst.measure = measure;
    el._sauceInstance = inst;
    instances.push(inst);
    return inst;
  }

  function clampStretchForNeighbors(inst, dirX, dirY, stretch) {
    if (stretch <= 0.1) return stretch;
    const r = inst.rect;
    let allowed = stretch;
    for (let i = 0; i < instances.length; i++) {
      const other = instances[i];
      if (other === inst || !other.rect.width) continue;
      const o = other.rect;
      const horizOverlap = r.bottom > o.top - 16 && r.top < o.bottom + 16;
      const vertOverlap = r.right > o.left - 16 && r.left < o.right + 16;

      if (horizOverlap && dirX > 0.15 && o.left >= r.right - 2) {
        const gap = Math.max(0, (o.left - r.right - SAUCE_CONFIG.neighborMargin) * 0.52);
        allowed = Math.min(allowed, gap / dirX);
      } else if (horizOverlap && dirX < -0.15 && o.right <= r.left + 2) {
        const gap = Math.max(0, (r.left - o.right - SAUCE_CONFIG.neighborMargin) * 0.52);
        allowed = Math.min(allowed, gap / -dirX);
      }
      if (vertOverlap && dirY > 0.15 && o.top >= r.bottom - 2) {
        const gap = Math.max(0, (o.top - r.bottom - SAUCE_CONFIG.neighborMargin) * 0.52);
        allowed = Math.min(allowed, gap / dirY);
      } else if (vertOverlap && dirY < -0.15 && o.bottom <= r.top + 2) {
        const gap = Math.max(0, (r.top - o.bottom - SAUCE_CONFIG.neighborMargin) * 0.52);
        allowed = Math.min(allowed, gap / -dirY);
      }
    }
    return Math.max(0, allowed);
  }

  function stepInstance(inst, dtSec) {
    const r = inst.el.getBoundingClientRect();
    inst.rect.left = r.left;
    inst.rect.top = r.top;
    if (Math.abs(r.width - inst.rect.width) > 1 || Math.abs(r.height - inst.rect.height) > 1) {
      inst.measure();
    }
    if (!inst.points.length || !inst.rect.width) return false;

    const cfg = inst.cfg;
    const pts = inst.points;
    const n = pts.length;
    inst.time += dtSec;

    // Nearest point on button rectangle to current pointer
    const cx = Math.max(r.left, Math.min(pointerX, r.right));
    const cy = Math.max(r.top, Math.min(pointerY, r.bottom));
    const outsideDx = pointerX - cx;
    const outsideDy = pointerY - cy;
    const outsideDist = Math.hypot(outsideDx, outsideDy);

    const inside = pointerActive && outsideDist < 0.5 &&
      pointerX >= r.left && pointerX <= r.right && pointerY >= r.top && pointerY <= r.bottom;
    const near = pointerActive && !inside && outsideDist <= cfg.attractionRadius;

    inst.isHovering = inside;

    let localTargetX = 0;
    let localTargetY = 0;
    let pullStrength = 0;
    let dirX = 0;
    let dirY = 0;

    if (near) {
      dirX = outsideDx / outsideDist;
      dirY = outsideDy / outsideDist;
      const proximity = 1 - outsideDist / cfg.attractionRadius;
      // Smooth cubic falloff feels thick and cohesive, not linear/snappy
      const eased = proximity * proximity * (3 - 2 * proximity);
      const rawStretch = cfg.maxStretch * eased;
      const clampedStretch = clampStretchForNeighbors(inst, dirX, dirY, rawStretch);
      pullStrength = clampedStretch;
      localTargetX = cx - r.left;
      localTargetY = cy - r.top;
      inst.sheenX += ((localTargetX / r.width) - inst.sheenX) * 0.14;
      inst.sheenY += ((localTargetY / r.height) - inst.sheenY) * 0.14;
    } else if (inside) {
      const lx = (pointerX - r.left) / r.width;
      const ly = (pointerY - r.top) / r.height;
      inst.sheenX += (lx - inst.sheenX) * 0.18;
      inst.sheenY += (ly - inst.sheenY) * 0.18;
    } else {
      inst.sheenX += (0.48 - inst.sheenX) * 0.08;
      inst.sheenY += (0.24 - inst.sheenY) * 0.08;
    }

    // Subtle internal sauce flow shift
    const wantDriftX = inside ? (inst.sheenX - 0.5) * 14 * cfg.textureDrift
      : near ? dirX * pullStrength * cfg.textureDrift : 0;
    const wantDriftY = inside ? (inst.sheenY - 0.5) * 10 * cfg.textureDrift
      : near ? dirY * pullStrength * cfg.textureDrift : 0;
    inst.driftX += (wantDriftX - inst.driftX) * (0.14 * (1 - cfg.viscosity * 0.45));
    inst.driftY += (wantDriftY - inst.driftY) * (0.14 * (1 - cfg.viscosity * 0.45));

    // Restrained click compression pulse
    const targetPress = inst.isPressed ? 1 : 0;
    inst.pressEnergy += (targetPress - inst.pressEnergy) * (inst.isPressed ? 0.36 : 0.16);

    const w = inst.rect.width;
    const h = inst.rect.height;
    const midX = w * 0.5;
    const midY = h * 0.5;
    const spreadSq = cfg.spreadWidth * cfg.spreadWidth;

    let maxEnergy = Math.abs(inst.pressEnergy) > 0.008 ? inst.pressEnergy : 0;
    const dtScale = Math.min(dtSec * 60, 1.8);

    // Compute per-vertex target offset + neighbor surface-tension coupling
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      let tx = 0;
      let ty = 0;

      if (near && pullStrength > 0.2) {
        const pdx = p.bx - localTargetX;
        const pdy = p.by - localTargetY;
        const distSq = pdx * pdx + pdy * pdy;
        const gauss = Math.exp(-distSq / (2 * spreadSq));
        // Rounded viscous tip + subtle shoulder pinch so the sauce forms a believable liquid neck
        const tipProfile = Math.pow(gauss, 1.75);
        const shoulderDist = Math.sqrt(distSq) / Math.max(1, cfg.spreadWidth);
        const neckPinch = shoulderDist > 0.7 && shoulderDist < 2.2
          ? Math.sin(((shoulderDist - 0.7) / 1.5) * Math.PI) * 0.14
          : 0;
        const irreg = cfg.irregularity > 0
          ? 1 + cfg.irregularity * (0.55 * Math.sin(p.phase * 5 + inst.time * 1.4) + 0.45 * Math.cos(p.phase * 9))
          : 1;
        const proj = Math.max(0.10, p.nx * dirX + p.ny * dirY);
        const pull = pullStrength * tipProfile * proj * irreg;
        const pinch = pullStrength * neckPinch;
        // Tangent vector pulls adjacent shoulders softly inward behind the extending meniscus
        tx += dirX * pull - p.nx * pinch * 0.55;
        ty += dirY * pull - p.ny * pinch * 0.55;
      } else if (inside) {
        const lx = pointerX - r.left;
        const ly = pointerY - r.top;
        const distSq = (p.bx - lx) * (p.bx - lx) + (p.by - ly) * (p.by - ly);
        const gather = Math.exp(-distSq / (2 * (cfg.spreadWidth * 1.35) * (cfg.spreadWidth * 1.35)));
        const swirl = cfg.irregularity > 0 ? Math.sin(p.phase * 4 + inst.time * 2.2) * 0.9 * cfg.irregularity : 0;
        tx += p.nx * (cfg.hoverGather * gather + swirl);
        ty += p.ny * (cfg.hoverGather * gather + swirl);
      }

      // Click compression: squash gently inward, bulge sides slightly (volume conservation)
      if (inst.pressEnergy > 0.005) {
        const normX = (p.bx - midX) / Math.max(1, midX);
        const normY = (p.by - midY) / Math.max(1, midY);
        const c = cfg.clickCompress * inst.pressEnergy;
        tx -= normX * w * c * 0.14;
        ty -= normY * h * c * 0.34;
        if (Math.abs(p.nx) > 0.6) tx += p.nx * w * c * 0.09;
      }

      const prev = pts[(i - 1 + n) % n];
      const next = pts[(i + 1) % n];
      const lapX = (prev.dx + next.dx) * 0.5 - p.dx;
      const lapY = (prev.dy + next.dy) * 0.5 - p.dy;

      const fx = (tx - p.dx) * cfg.stiffness + lapX * cfg.surfaceTension * 0.24;
      const fy = (ty - p.dy) * cfg.stiffness + lapY * cfg.surfaceTension * 0.24;

      const damp = Math.pow(cfg.damping, dtScale);
      p.vx = (p.vx + fx * dtScale) * damp;
      p.vy = (p.vy + fy * dtScale) * damp;
      p.dx += p.vx * dtScale;
      p.dy += p.vy * dtScale;

      const e = Math.abs(p.dx) + Math.abs(p.dy) + Math.abs(p.vx) + Math.abs(p.vy);
      if (e > maxEnergy) maxEnergy = e;
    }

    inst.energy = maxEnergy;
    const active = near || inside || inst.isPressed || maxEnergy > SAUCE_CONFIG.settleEpsilon;
    if (!active) {
      // Snap cleanly back to rest once viscous oscillation fully dies out
      for (let i = 0; i < n; i++) {
        pts[i].dx = 0;
        pts[i].dy = 0;
        pts[i].vx = 0;
        pts[i].vy = 0;
      }
      inst.driftX = 0;
      inst.driftY = 0;
      inst.pressEnergy = 0;
      inst.energy = 0;
      inst.needsDraw = true;
    }
    return active;
  }

  function traceClosedSmoothPath(ctx, pts, pad) {
    const n = pts.length;
    ctx.beginPath();
    const firstMidX = pad + (pts[n - 1].bx + pts[n - 1].dx + pts[0].bx + pts[0].dx) * 0.5;
    const firstMidY = pad + (pts[n - 1].by + pts[n - 1].dy + pts[0].by + pts[0].dy) * 0.5;
    ctx.moveTo(firstMidX, firstMidY);
    for (let i = 0; i < n; i++) {
      const curr = pts[i];
      const next = pts[(i + 1) % n];
      const cx = pad + curr.bx + curr.dx;
      const cy = pad + curr.by + curr.dy;
      const mx = pad + (curr.bx + curr.dx + next.bx + next.dx) * 0.5;
      const my = pad + (curr.by + curr.dy + next.by + next.dy) * 0.5;
      ctx.quadraticCurveTo(cx, cy, mx, my);
    }
    ctx.closePath();
  }

  function renderInstance(inst) {
    if (!inst.img || !inst.points.length) return;
    const ctx = inst.ctx;
    const cfg = inst.cfg;
    const pad = inst.pad;
    const w = inst.rect.width;
    const h = inst.rect.height;
    const cw = w + pad * 2;
    const ch = h + pad * 2;

    ctx.clearRect(0, 0, cw, ch);

    // 1. Soft grounded shadow cast beneath the living sauce body
    ctx.save();
    traceClosedSmoothPath(ctx, inst.points, pad);
    ctx.shadowColor = cfg.dropShadowColor;
    ctx.shadowBlur = cfg.dropShadowBlur;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = cfg.dropShadowY;
    ctx.fillStyle = cfg.baseColor;
    ctx.fill();
    ctx.restore();

    // 2. Clip inside the deformed organic liquid path and paint the photographic sauce texture
    ctx.save();
    traceClosedSmoothPath(ctx, inst.points, pad);
    ctx.clip();

    // Overscan draw rect so stretched tendrils never expose empty texture edges
    const overscan = pad + 8;
    const drawW = w + overscan * 2;
    const drawH = h + overscan * 2;
    const imgAspect = inst.img.naturalWidth / Math.max(1, inst.img.naturalHeight);
    let sxW = drawW;
    let sxH = drawW / imgAspect;
    if (sxH < drawH) {
      sxH = drawH;
      sxW = drawH * imgAspect;
    }
    const drawX = pad - overscan - (sxW - drawW) * 0.5 + inst.driftX;
    const drawY = pad - overscan - (sxH - drawH) * 0.5 + inst.driftY;
    ctx.drawImage(inst.img, drawX, drawY, sxW, sxH);

    // Subtle tonal depth veil keeping WCAG AA label legibility rock-solid
    const veil = ctx.createLinearGradient(0, pad, 0, pad + h);
    veil.addColorStop(0, cfg.veilTop);
    veil.addColorStop(1, cfg.veilBottom);
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, cw, ch);

    // Directional wet/creamy specular highlight reacting subtly to pointer direction
    const hx = pad + inst.sheenX * w;
    const hy = pad + inst.sheenY * h;
    const sheenRad = Math.max(w, h) * 0.72;
    const sheen = ctx.createRadialGradient(hx, hy, 2, hx, hy, sheenRad);
    sheen.addColorStop(0, cfg.highlightColor);
    sheen.addColorStop(0.55, "rgba(255,255,255,0)");
    ctx.globalAlpha = inst.isHovering ? cfg.sheenStrength * 1.15 : cfg.sheenStrength * 0.78;
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, cw, ch);
    ctx.globalAlpha = 1;

    // Soft natural meniscus thickness shading (no hard rubber bevel or pen outline!)
    ctx.globalCompositeOperation = "source-atop";
    traceClosedSmoothPath(ctx, inst.points, pad);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = cfg.innerShadowColor;
    ctx.stroke();

    ctx.restore();

    inst.needsDraw = false;
  }

  let lastFrame = 0;

  function tick(now) {
    if (document.hidden) {
      rafId = null;
      return;
    }
    if (!lastFrame) lastFrame = now;
    const dtSec = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    let anyActive = false;
    for (let i = 0; i < instances.length; i++) {
      const inst = instances[i];
      if (!inst.el.isConnected) continue;
      const active = stepInstance(inst, dtSec);
      if (active || inst.needsDraw) {
        renderInstance(inst);
      }
      if (active) anyActive = true;
    }

    if (anyActive) {
      rafId = global.requestAnimationFrame(tick);
    } else {
      rafId = null;
      lastFrame = 0;
    }
  }

  function kickLoop() {
    if (rafId !== null || document.hidden || !canAnimate()) return;
    lastFrame = 0;
    rafId = global.requestAnimationFrame(tick);
  }

  function canAnimate() {
    return finePointerMq.matches && !reducedMotionMq.matches;
  }

  function bindGlobalListeners() {
    if (listenersBound) return;
    listenersBound = true;

    global.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = true;
      kickLoop();
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      pointerActive = false;
      pointerX = -9999;
      pointerY = -9999;
      kickLoop();
    });

    global.addEventListener("scroll", () => {
      if (pointerActive) kickLoop();
    }, { passive: true });

    global.addEventListener("resize", () => {
      instances.forEach((inst) => {
        if (inst.measure()) renderInstance(inst);
      });
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId !== null) {
        global.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && pointerActive) {
        kickLoop();
      }
    });

    const onMediaChange = () => {
      if (!canAnimate()) {
        if (rafId !== null) {
          global.cancelAnimationFrame(rafId);
          rafId = null;
        }
        instances.forEach((inst) => {
          inst.el.classList.remove("is-liquid-ready");
        });
      } else {
        instances.forEach((inst) => {
          if (inst.img && inst.measure()) {
            inst.el.classList.add("is-liquid-ready");
            renderInstance(inst);
          }
        });
      }
    };
    if (typeof finePointerMq.addEventListener === "function") finePointerMq.addEventListener("change", onMediaChange);
    if (typeof reducedMotionMq.addEventListener === "function") reducedMotionMq.addEventListener("change", onMediaChange);
  }

  function refresh() {
    if (!canAnimate()) {
      document.querySelectorAll(".sauce-button").forEach((el) => {
        el.classList.remove("is-liquid-ready");
      });
      return;
    }
    bindGlobalListeners();
    document.querySelectorAll(".sauce-button").forEach((el) => {
      const inst = createSauceInstance(el);
      if (inst.img && inst.measure()) {
        el.classList.add("is-liquid-ready");
        renderInstance(inst);
      }
    });
  }

  global.MomoSauceButtons = {
    config: SAUCE_CONFIG,
    refresh
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh);
  } else {
    refresh();
  }
})(window);
