/* ============================================================
   Orbit hero
   -----------------------------------------------------------
   Centre : a dot-matrix globe on canvas, spinning on its axis,
            with Kathmandu marked.
   Around : three CSS-3D rings plus four labels that revolve on
            their own inclined orbits.

   The labels are projected here in JS rather than living inside
   the preserve-3d layer, so their text stays upright and crisp
   instead of being skewed by the parent's 3D transform.

   Everything shares one rotation, so dragging moves the whole
   scene as a single object. Hover pauses the revolution so a
   moving label is still clickable.

   Land data: assets/js/globe-data.js (Natural Earth, public domain)
   ============================================================ */
(() => {
  'use strict';

  const root  = document.getElementById('orbit');
  const space = document.getElementById('orbitSpace');
  const host  = document.getElementById('orbitNodes');
  const cv    = document.getElementById('globe');
  if (!root || !space || !host) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const TAU = Math.PI * 2;

  /* ---- what orbits ----------------------------------------------------- */
  const NODES = [
    { label: 'AI / ML',             icon: '◈', href: '#skills',   r: 0.78, tilt: 0.30, phase: 0.00, speed: 0.17 },
    { label: 'Cybersecurity',       icon: '⛨', href: '#skills',   r: 0.95, tilt: 0.52, phase: 1.90, speed: -0.13 },
    { label: 'Data Analytics',      icon: '▦', href: '#skills',   r: 0.88, tilt: 0.16, phase: 3.40, speed: 0.21 },
    { label: 'Internet Governance', icon: '✦', href: '#research', r: 1.04, tilt: 0.63, phase: 5.00, speed: -0.10 }
  ];

  const DOTS = Array.from({ length: 12 }, () => ({
    r: 0.66 + Math.random() * 0.46,
    tilt: Math.random() * 0.8 - 0.1,
    phase: Math.random() * TAU,
    speed: (Math.random() * 0.22 + 0.07) * (Math.random() < 0.5 ? -1 : 1),
    size: Math.random() * 2.2 + 1.5
  }));

  /* ---- build the labels ------------------------------------------------ */
  const frag = document.createDocumentFragment();
  NODES.forEach(n => {
    const a = document.createElement('a');
    a.className = 'onode';
    a.href = n.href;
    a.innerHTML = `<span class="onode__ico" aria-hidden="true">${n.icon}</span>${n.label}`;
    n.el = a; frag.appendChild(a);
  });
  DOTS.forEach(d => {
    const s = document.createElement('span');
    s.className = 'odot';
    s.style.width = s.style.height = d.size + 'px';
    d.el = s; frag.appendChild(s);
  });
  host.appendChild(frag);

  /* ---- interaction ----------------------------------------------------- */
  let rx = -0.34, ry = 0.22, tx = rx, ty = ry;
  let dragging = false, lastX = 0, lastY = 0, moved = 0;
  let spin = 0, gspin = 0, paused = false;

  root.addEventListener('pointerdown', e => {
    dragging = true; moved = 0;
    lastX = e.clientX; lastY = e.clientY;
    root.classList.add('is-dragging');
    root.setPointerCapture?.(e.pointerId);
  });
  const endDrag = () => { dragging = false; root.classList.remove('is-dragging'); };
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);

  root.addEventListener('pointermove', e => {
    if (dragging) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      moved += Math.abs(dx) + Math.abs(dy);
      ty += dx * 0.006;
      tx = clamp(tx + dy * 0.005, -1.15, 0.55);
      lastX = e.clientX; lastY = e.clientY;
    } else {
      const b = root.getBoundingClientRect();
      ty = ((e.clientX - b.left) / b.width - 0.5) * 0.75 + 0.22;
      tx = ((e.clientY - b.top) / b.height - 0.5) * 0.4 - 0.34;
    }
  });

  // a drag must not also follow the link under the cursor
  host.addEventListener('click', e => { if (moved > 8) e.preventDefault(); }, true);
  root.addEventListener('pointerenter', () => { paused = true; });
  root.addEventListener('pointerleave', () => { paused = false; endDrag(); });

  /* ---- label projection ------------------------------------------------ */
  const DEPTH = 760;
  function place(o, radiusPx) {
    const a = o.phase + spin * o.speed;
    let x = Math.cos(a) * radiusPx * o.r;
    let z = Math.sin(a) * radiusPx * o.r;
    let y = -z * Math.sin(o.tilt);
    z = z * Math.cos(o.tilt);

    const cy = Math.cos(ry), sy = Math.sin(ry);
    const x2 = x * cy + z * sy;
    const z2 = -x * sy + z * cy;

    const cx = Math.cos(rx), sx = Math.sin(rx);
    const y2 = y * cx - z2 * sx;
    const z3 = y * sx + z2 * cx;

    const scale = DEPTH / (DEPTH - z3);
    return { x: x2 * scale, y: y2 * scale, z: z3, scale };
  }

  /* ---- globe ----------------------------------------------------------- */
  const LAND = [];
  if (cv && Array.isArray(window.GLOBE_LAND)) {
    const raw = window.GLOBE_LAND;
    for (let i = 0; i < raw.length; i += 2) {
      const la = (raw[i] / 10) * Math.PI / 180;
      const lo = (raw[i + 1] / 10) * Math.PI / 180;
      LAND.push({ cla: Math.cos(la), sla: Math.sin(la), lo });
    }
  }

  // Kathmandu
  const KTM = { la: 27.7172 * Math.PI / 180, lo: 85.3240 * Math.PI / 180 };

  const ctx = cv ? cv.getContext('2d') : null;
  let gw = 0, gh = 0, gR = 0, dpr = 1;

  function sizeGlobe() {
    if (!cv) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    gw = cv.clientWidth; gh = cv.clientHeight;
    if (!gw || !gh) return;
    cv.width = Math.round(gw * dpr);
    cv.height = Math.round(gh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gR = Math.min(gw, gh) * 0.46;
  }

  function project(cla, sla, lo, yaw, cp, sp) {
    const a = lo + yaw;
    const x0 = cla * Math.sin(a);
    const y0 = sla;
    const z0 = cla * Math.cos(a);
    const y1 = y0 * cp - z0 * sp;
    const z1 = y0 * sp + z0 * cp;
    return { x: x0, y: y1, z: z1 };
  }

  function drawGlobe() {
    if (!ctx || !gw) return;
    const cx = gw / 2, cy = gh / 2;
    ctx.clearRect(0, 0, gw, gh);

    const yaw = ry + gspin;
    const pitch = clamp(-rx * 0.9, -0.7, 0.7);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    // atmosphere
    const atmo = ctx.createRadialGradient(cx, cy, gR * 0.72, cx, cy, gR * 1.26);
    atmo.addColorStop(0, 'rgba(34,211,238,0.00)');
    atmo.addColorStop(0.62, 'rgba(34,211,238,0.17)');
    atmo.addColorStop(1, 'rgba(124,92,255,0.00)');
    ctx.fillStyle = atmo;
    ctx.beginPath(); ctx.arc(cx, cy, gR * 1.26, 0, TAU); ctx.fill();

    // ocean body
    const body = ctx.createRadialGradient(cx - gR * 0.3, cy - gR * 0.35, gR * 0.1, cx, cy, gR);
    body.addColorStop(0, 'rgba(37,45,78,0.95)');
    body.addColorStop(1, 'rgba(10,13,24,0.95)');
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(cx, cy, gR, 0, TAU); ctx.fill();

    // rim
    ctx.strokeStyle = 'rgba(124,160,255,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, gR, 0, TAU); ctx.stroke();

    // graticule
    ctx.strokeStyle = 'rgba(150,170,230,0.10)';
    ctx.lineWidth = 1;
    for (let k = -60; k <= 60; k += 30) {          // parallels
      const la = k * Math.PI / 180, cla = Math.cos(la), sla = Math.sin(la);
      ctx.beginPath();
      let on = false;
      for (let a = 0; a <= 360; a += 4) {
        const p = project(cla, sla, a * Math.PI / 180, yaw, cp, sp);
        if (p.z <= 0) { on = false; continue; }
        const px = cx + p.x * gR, py = cy - p.y * gR;
        if (!on) { ctx.moveTo(px, py); on = true; } else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    for (let m = 0; m < 180; m += 30) {            // meridians
      ctx.beginPath();
      let on = false;
      for (let a = -90; a <= 90; a += 4) {
        const la = a * Math.PI / 180;
        const p = project(Math.cos(la), Math.sin(la), m * Math.PI / 180, yaw, cp, sp);
        if (p.z <= 0) { on = false; continue; }
        const px = cx + p.x * gR, py = cy - p.y * gR;
        if (!on) { ctx.moveTo(px, py); on = true; } else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // land
    const r0 = gR * 0.0125;
    for (let i = 0; i < LAND.length; i++) {
      const L = LAND[i];
      const p = project(L.cla, L.sla, L.lo, yaw, cp, sp);
      if (p.z <= 0.02) continue;
      const px = cx + p.x * gR, py = cy - p.y * gR;
      const d = p.z;                                  // 0 at limb, 1 facing us
      ctx.globalAlpha = 0.22 + 0.72 * d;
      ctx.fillStyle = d > 0.55 ? '#7fd8ef' : '#4a7fb5';
      ctx.beginPath(); ctx.arc(px, py, r0 * (0.55 + 0.75 * d), 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Kathmandu
    const k = project(Math.cos(KTM.la), Math.sin(KTM.la), KTM.lo, yaw, cp, sp);
    if (k.z > 0.04) {
      const px = cx + k.x * gR, py = cy - k.y * gR;
      const t = (performance.now() % 2200) / 2200;
      ctx.globalAlpha = (1 - t) * 0.75 * k.z;
      ctx.strokeStyle = '#ffd36e'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(px, py, 3 + t * gR * 0.11, 0, TAU); ctx.stroke();
      ctx.globalAlpha = Math.min(1, k.z + 0.25);
      ctx.fillStyle = '#ffd36e';
      ctx.beginPath(); ctx.arc(px, py, 2.6, 0, TAU); ctx.fill();
      ctx.shadowColor = '#ffd36e'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(px, py, 2.6, 0, TAU); ctx.fill();
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }

    // limb shading, so the sphere reads as round
    const shade = ctx.createRadialGradient(cx - gR * 0.28, cy - gR * 0.32, gR * 0.25, cx, cy, gR);
    shade.addColorStop(0, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(3,4,9,0.62)');
    ctx.fillStyle = shade;
    ctx.beginPath(); ctx.arc(cx, cy, gR, 0, TAU); ctx.fill();
  }

  /* ---- loop ------------------------------------------------------------ */
  let radius = 150;
  const measure = () => { radius = root.clientWidth * 0.36; sizeGlobe(); };
  new ResizeObserver(measure).observe(root);
  measure();

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.01 })
    .observe(root);

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!visible) return;

    if (!reduced) {
      if (!paused) spin += dt;
      gspin += dt * 0.085;                 // the globe keeps turning even on hover
    }

    rx += (tx - rx) * 0.07;
    ry += (ty - ry) * 0.07;

    space.style.transform = `rotateX(${rx}rad) rotateY(${ry}rad)`;

    for (const n of NODES) {
      const p = place(n, radius);
      n.el.style.transform =
        `translate3d(calc(-50% + ${p.x.toFixed(1)}px), calc(-50% + ${p.y.toFixed(1)}px), 0) scale(${p.scale.toFixed(3)})`;
      n.el.style.zIndex = (1000 + Math.round(p.z)).toString();
      n.el.style.opacity = (0.42 + 0.58 * clamp((p.z + radius) / (radius * 2), 0, 1)).toFixed(2);
    }
    for (const d of DOTS) {
      const p = place(d, radius);
      d.el.style.transform =
        `translate3d(calc(-50% + ${p.x.toFixed(1)}px), calc(-50% + ${p.y.toFixed(1)}px), 0) scale(${p.scale.toFixed(3)})`;
      d.el.style.opacity = (0.12 + 0.62 * clamp((p.z + radius) / (radius * 2), 0, 1)).toFixed(2);
    }

    drawGlobe();
  }
  requestAnimationFrame(frame);
})();
