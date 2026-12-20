/* ============================================================
   Srijan Gajurel — interactions
   Vanilla ports of the React Bits effects used on this page:
   Split Text · Blur/Fade Content · Decrypted Text · Count Up ·
   Spotlight Card · Tilted Card · Glow Cursor · Click Spark ·
   Scroll Velocity marquee · Particles · Pill Nav indicator
   ============================================================ */
(() => {
  'use strict';

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  /* ---------------------------------------------------------
     1. Split Text — wrap each character for staggered entry
     --------------------------------------------------------- */
  $$('[data-split]').forEach(el => {
    const text = el.textContent.trim();
    el.textContent = '';
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'char';
      s.style.setProperty('--i', i);
      s.textContent = ch === ' ' ? ' ' : ch;
      el.appendChild(s);
    });
    el.setAttribute('aria-label', text);
  });

  /* ---------------------------------------------------------
     2. Reveal on scroll (Fade / Blur Content)
     --------------------------------------------------------- */
  const revealables = $$('[data-reveal], [data-split]');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--d', (e.target.dataset.revealDelay || 0) + 'ms');
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    revealables.forEach(el => io.observe(el));
  } else {
    revealables.forEach(el => el.classList.add('in'));
  }

  /* ---------------------------------------------------------
     3. Scroll progress bar
     --------------------------------------------------------- */
  const bar = $('#scrollProgress');
  const nav = $('#nav');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
    if (nav) nav.classList.toggle('is-stuck', scrollY > 24);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------
     4. Pill Nav — sliding indicator + scroll spy
     --------------------------------------------------------- */
  const pill = $('.nav__pill');
  const ind  = $('#navIndicator');
  const links = $$('.nav__link');

  const moveTo = (el) => {
    if (!el || !ind || !pill) return;
    const a = el.getBoundingClientRect(), b = pill.getBoundingClientRect();
    ind.style.width = a.width + 'px';
    ind.style.transform = `translateX(${a.left - b.left - 5}px)`;
  };

  let activeLink = null;
  links.forEach(l => l.addEventListener('mouseenter', () => { ind?.classList.add('is-on'); moveTo(l); }));
  pill?.addEventListener('mouseleave', () => {
    if (activeLink) moveTo(activeLink); else ind?.classList.remove('is-on');
  });

  const sections = $$('main section[id]');
  const railLinks = $$('#rail a');

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const id = e.target.id;

        // top pill nav
        const link = links.find(l => l.getAttribute('href') === '#' + id);
        links.forEach(l => l.classList.toggle('is-active', l === link));
        if (link) { activeLink = link; ind?.classList.add('is-on'); moveTo(link); }
        else if (id === 'home') { activeLink = null; ind?.classList.remove('is-on'); }

        // side dot rail
        railLinks.forEach(r => {
          const on = r.getAttribute('href') === '#' + id;
          r.classList.toggle('is-active', on);
          if (on) r.setAttribute('aria-current', 'true');
          else r.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));
  }

  /* ---------------------------------------------------------
     4b. Dot rail - jump between sections
     --------------------------------------------------------- */
  if (railLinks.length) {
    const ids = railLinks.map(r => r.getAttribute('href').slice(1));

    const goTo = (i) => {
      const el = document.getElementById(ids[clamp(i, 0, ids.length - 1)]);
      if (!el) return;
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    };

    railLinks.forEach((r, i) => {
      r.addEventListener('click', (e) => { e.preventDefault(); goTo(i); });
    });

    // Alt + arrow keys step through sections, matching the rail.
    // Plain arrows are left alone - hijacking them breaks normal scrolling.
    addEventListener('keydown', (e) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const cur = railLinks.findIndex(r => r.classList.contains('is-active'));
      e.preventDefault();
      goTo((cur < 0 ? 0 : cur) + (e.key === 'ArrowDown' ? 1 : -1));
    });
  }
  addEventListener('resize', () => activeLink && moveTo(activeLink));

  /* ---------------------------------------------------------
     5. Mobile drawer
     --------------------------------------------------------- */
  const burger = $('#burger'), drawer = $('#drawer');
  const setDrawer = (open) => {
    if (!burger || !drawer) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.hidden = !open;
  };
  burger?.addEventListener('click', () => setDrawer(drawer.hidden));
  drawer?.addEventListener('click', e => { if (e.target.tagName === 'A') setDrawer(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setDrawer(false); });

  /* ---------------------------------------------------------
     6. Decrypted Text — rotating role line
     --------------------------------------------------------- */
  const rotator = $('#roleRotator');
  if (rotator) {
    const roles = [
      'Computer Engineer',
      'AI & Cybersecurity Enthusiast',
      'Data Analytics Practitioner',
      'Youth Leader',
      'Internet Governance Enthusiast'
    ];
    const glyphs = '!<>-_\\/[]{}—=+*^?#01';
    let idx = 0;

    const scrambleTo = (next) => new Promise(resolve => {
      const from = rotator.textContent, len = Math.max(from.length, next.length);
      const queue = [];
      for (let i = 0; i < len; i++) {
        queue.push({
          from: from[i] || '', to: next[i] || '',
          start: Math.floor(Math.random() * 22),
          end: Math.floor(Math.random() * 22) + 22
        });
      }
      let frame = 0;
      const tick = () => {
        let out = '', done = 0;
        queue.forEach(q => {
          if (frame >= q.end) { done++; out += q.to; }
          else if (frame >= q.start) {
            if (!q.char || Math.random() < 0.3) q.char = glyphs[Math.floor(Math.random() * glyphs.length)];
            out += q.char;
          } else out += q.from;
        });
        rotator.textContent = out;
        if (done === queue.length) return resolve();
        frame++;
        requestAnimationFrame(tick);
      };
      tick();
    });

    if (!reduced) {
      const cycle = async () => {
        await new Promise(r => setTimeout(r, 2600));
        idx = (idx + 1) % roles.length;
        await scrambleTo(roles[idx]);
        cycle();
      };
      cycle();
    }
  }

  /* ---------------------------------------------------------
     7. Count Up
     --------------------------------------------------------- */
  const counters = $$('.count');
  if (counters.length && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        cio.unobserve(el);
        const target = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.decimals || '0', 10);
        const suffix = el.dataset.suffix || '';
        if (reduced) { el.textContent = target.toFixed(dec) + suffix; return; }
        const dur = 1400, t0 = performance.now();
        const step = (now) => {
          const p = clamp((now - t0) / dur, 0, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (target * eased).toFixed(dec) + (p === 1 ? suffix : '');
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach(c => cio.observe(c));
  }

  /* ---------------------------------------------------------
     8. Spotlight Card — track pointer inside each card
     --------------------------------------------------------- */
  $$('.card--spot').forEach(card => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------------------------------------------------------
     9. Tilted Card
     --------------------------------------------------------- */
  if (!reduced && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('[data-tilt]').forEach(card => {
      let raf = 0;
      const onMove = (e) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform =
            `perspective(1100px) rotateY(${px * 5}deg) rotateX(${-py * 5}deg) translateY(-5px)`;
        });
      };
      // Inline transitions so the tilt never fights the reveal animation's
      // slow transform easing (inline styles win on specificity).
      card.addEventListener('pointerenter', () => {
        card.style.transition = 'transform .15s ease-out, border-color .35s, box-shadow .35s';
        card.style.willChange = 'transform';
      });
      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', () => {
        cancelAnimationFrame(raf);
        card.style.transition = 'transform .55s cubic-bezier(.16,1,.3,1), border-color .35s, box-shadow .35s';
        card.style.transform = '';
        card.style.willChange = 'auto';
      });
    });
  }

  /* ---------------------------------------------------------
     10. Glow Cursor (lerped)
     --------------------------------------------------------- */
  const glow = $('#cursorGlow');
  if (glow && !reduced && matchMedia('(pointer:fine)').matches) {
    let tx = innerWidth / 2, ty = innerHeight / 2, cx = tx, cy = ty;
    addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      document.body.classList.add('has-pointer');
    }, { passive: true });
    const loop = () => {
      cx += (tx - cx) * 0.09; cy += (ty - cy) * 0.09;
      glow.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------------------------------------------------------
     11. Click Spark
     --------------------------------------------------------- */
  if (!reduced) {
    addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      const n = 8;
      for (let i = 0; i < n; i++) {
        const s = document.createElement('span');
        s.className = 'spark';
        s.style.left = e.clientX + 'px';
        s.style.top = e.clientY + 'px';
        document.body.appendChild(s);
        const ang = (Math.PI * 2 * i) / n, dist = 26 + Math.random() * 20;
        s.animate(
          [
            { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
            { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(0)`, opacity: 0 }
          ],
          { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' }
        ).onfinish = () => s.remove();
      }
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     12. Scroll Velocity marquee
     --------------------------------------------------------- */
  const track = $('#marqueeTrack');
  if (track && !reduced) {
    track.innerHTML += track.innerHTML;          // seamless loop
    let offset = 0, half = track.scrollWidth / 2;
    let vel = 0, lastY = scrollY;
    addEventListener('scroll', () => {
      vel = clamp((scrollY - lastY) * 0.35, -22, 22);
      lastY = scrollY;
    }, { passive: true });
    const remeasure = () => { half = track.scrollWidth / 2; };
    addEventListener('resize', remeasure);
    // web fonts change the track width once they land
    if (document.fonts?.ready) document.fonts.ready.then(remeasure);
    const run = () => {
      offset -= 0.65 + Math.abs(vel);
      vel *= 0.9;
      if (-offset >= half) offset += half;
      track.style.transform = `translate3d(${offset}px,0,0)`;
      requestAnimationFrame(run);
    };
    run();
  }

  /* ---------------------------------------------------------
     13. Particles background
     --------------------------------------------------------- */
  const cv = $('#particles');
  if (cv && !reduced) {
    const ctx = cv.getContext('2d');
    let dots = [], w = 0, h = 0, dpr = 1;

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = clamp(Math.round((w * h) / 20000), 24, 90);
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
        r: Math.random() * 1.5 + 0.5,
        a: Math.random() * 0.4 + 0.12
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        if (d.x < -10) d.x = w + 10; if (d.x > w + 10) d.x = -10;
        if (d.y < -10) d.y = h + 10; if (d.y > h + 10) d.y = -10;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(190,200,255,${d.a})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    };

    resize();
    addEventListener('resize', resize);
    draw();
  }

  /* ---------------------------------------------------------
     14. Small bits
     --------------------------------------------------------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const timeEl = $('#localTime');
  if (timeEl) {
    const tick = () => {
      try {
        timeEl.textContent = new Intl.DateTimeFormat('en-GB', {
          hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kathmandu'
        }).format(new Date());
      } catch { timeEl.textContent = '—'; }
    };
    tick(); setInterval(tick, 30000);
  }
})();
