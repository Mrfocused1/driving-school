/* =========================================================
   Clearway — animation library
   Ports of the decoded samenveiligonderweg.nl GSAP modules:
   draw-random-underline · rotating-text · sticky-title-scroll ·
   scroll-line (DrawSVG) · usps · magnetic-button · momentum-hover
   ========================================================= */
(function () {
  const CW = (window.Clearway = window.Clearway || {});

  /* The four hand-drawn squiggle underline paths (verbatim from source) */
  const SQUIGGLES = [
    '<svg viewBox="0 0 310 40" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><path d="M5 20.9999C26.7762 16.2245 49.5532 11.5572 71.7979 14.6666C84.9553 16.5057 97.0392 21.8432 109.987 24.3888C116.413 25.6523 123.012 25.5143 129.042 22.6388C135.981 19.3303 142.586 15.1422 150.092 13.3333C156.799 11.7168 161.702 14.6225 167.887 16.8333C181.562 21.7212 194.975 22.6234 209.252 21.3888C224.678 20.0548 239.912 17.991 255.42 18.3055C272.027 18.6422 288.409 18.867 305 17.9999" stroke="currentColor" stroke-width="15" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 310 40" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><path d="M5 24.2592C26.233 20.2879 47.7083 16.9968 69.135 13.8421C98.0469 9.5853 128.407 4.02322 158.059 5.14674C172.583 5.69708 187.686 8.66104 201.598 11.9696C207.232 13.3093 215.437 14.9471 220.137 18.3619C224.401 21.4596 220.737 25.6575 217.184 27.6168C208.309 32.5097 197.199 34.281 186.698 34.8486C183.159 35.0399 147.197 36.2657 155.105 26.5837C158.11 22.9053 162.993 20.6229 167.764 18.7924C178.386 14.7164 190.115 12.1115 201.624 10.3984C218.367 7.90626 235.528 7.06127 252.521 7.49276C258.455 7.64343 264.389 7.92791 270.295 8.41825C280.321 9.25056 296 10.8932 305 13.0242" stroke="currentColor" stroke-width="15" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 310 40" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><path d="M5 29.5014C9.61174 24.4515 12.9521 17.9873 20.9532 17.5292C23.7742 17.3676 27.0987 17.7897 29.6575 19.0014C33.2644 20.7093 35.6481 24.0004 39.4178 25.5014C48.3911 29.0744 55.7503 25.7731 63.3048 21.0292C67.9902 18.0869 73.7668 16.1366 79.3721 17.8903C85.1682 19.7036 88.2173 26.2464 94.4121 27.2514C102.584 28.5771 107.023 25.5064 113.276 20.6125C119.927 15.4067 128.83 12.3333 137.249 15.0014C141.418 16.3225 143.116 18.7528 146.581 21.0014C149.621 22.9736 152.78 23.6197 156.284 24.2514C165.142 25.8479 172.315 17.5185 179.144 13.5014C184.459 10.3746 191.785 8.74853 195.868 14.5292C199.252 19.3205 205.597 22.9057 211.621 22.5014C215.553 22.2374 220.183 17.8356 222.979 15.5569C225.4 13.5845 227.457 11.1105 230.742 10.5292C232.718 10.1794 234.784 12.9691 236.164 14.0014C238.543 15.7801 240.717 18.4775 243.356 19.8903C249.488 23.1729 255.706 21.2551 261.079 18.0014C266.571 14.6754 270.439 11.5202 277.146 13.6125C280.725 14.7289 283.221 17.209 286.393 19.0014C292.321 22.3517 298.255 22.5014 305 22.5014" stroke="currentColor" stroke-width="15" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 310 40" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><path d="M4.99805 20.9998C65.6267 17.4649 126.268 13.845 187.208 12.8887C226.483 12.2723 265.751 13.2796 304.998 13.9998" stroke="currentColor" stroke-width="15" stroke-linecap="round"/></svg>'
  ];
  CW.SQUIGGLES = SQUIGGLES;

  /* ---------- 1. Squiggle underline on hover ---------- */
  let underlineIdx = null;
  CW.initDrawRandomUnderline = function (scope) {
    scope.querySelectorAll('[data-draw-line]').forEach((el) => {
      const box = el.querySelector('[data-draw-line-box]');
      if (!box) return;
      let drawIn = null, drawOut = null;
      el.addEventListener('mouseenter', () => {
        if (drawIn && drawIn.isActive()) return;
        if (drawOut && drawOut.isActive()) drawOut.kill();
        if (underlineIdx === null) underlineIdx = Math.floor(Math.random() * SQUIGGLES.length);
        box.innerHTML = SQUIGGLES[underlineIdx];
        const path = box.querySelector('path');
        if (path) {
          gsap.set(path, { drawSVG: '0%' });
          drawIn = gsap.to(path, { duration: .5, drawSVG: '100%', ease: 'power2.inOut', onComplete: () => (drawIn = null) });
        }
        underlineIdx = (underlineIdx + 1) % SQUIGGLES.length;
      });
      el.addEventListener('mouseleave', () => {
        const path = box.querySelector('path');
        if (!path) return;
        const out = () => {
          if (drawOut && drawOut.isActive()) return;
          drawOut = gsap.to(path, { duration: .5, drawSVG: '100% 100%', ease: 'power2.inOut', onComplete: () => { drawOut = null; box.innerHTML = ''; } });
        };
        if (drawIn && drawIn.isActive()) drawIn.eventCallback('onComplete', out);
        else out();
      });
    });
  };

  /* ---------- 2. Rotating words with squiggle ---------- */
  CW.initRotatingText = function (scope) {
    scope.querySelectorAll('[data-rotating-words]').forEach((host) => {
      const step = parseFloat(host.getAttribute('data-step-duration') || '1.9');
      const words = (host.getAttribute('data-rotating-words') || '').split(',').map((s) => s.trim()).filter(Boolean);
      if (!words.length) return;
      let r = Math.floor(Math.random() * SQUIGGLES.length);
      const inner = document.createElement('span'); inner.className = 'rotating-text__inner';
      const wordEls = words.map((w) => {
        const word = document.createElement('span'); word.className = 'rotating-text__word'; word.textContent = w;
        const ln = document.createElement('span'); ln.className = 'line-wrapper'; ln.innerHTML = SQUIGGLES[r];
        word.appendChild(ln); inner.appendChild(word); r = (r + 1) % SQUIGGLES.length; return word;
      });
      host.textContent = ''; host.appendChild(inner);
      requestAnimationFrame(() => {
        // each word interchanges with a BLUR-FADE (out: fade+blur away, in: fade in from blur)
        gsap.set(wordEls, { autoAlpha: 0, filter: 'blur(14px)' });
        let i = 0;
        const first = wordEls[0];
        gsap.set(first, { autoAlpha: 1, filter: 'blur(0px)' });
        inner.style.width = first.getBoundingClientRect().width + 'px';
        gsap.fromTo(first.querySelector('svg path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: .7, ease: 'power2.inOut', delay: .25 });
        if (CW.reduced || wordEls.length < 2) return; // reduced-motion: show one word, no cycling
        gsap.delayedCall(step, function loop() {
          const next = (i + 1) % wordEls.length;
          const cur = wordEls[i], nx = wordEls[next];
          gsap.to(inner, { width: nx.getBoundingClientRect().width + 'px', duration: .7, ease: 'power3.inOut' });
          if (cur !== nx) gsap.to(cur, { autoAlpha: 0, filter: 'blur(14px)', duration: .5, ease: 'power2.in' });
          gsap.fromTo(nx, { autoAlpha: 0, filter: 'blur(14px)' }, { autoAlpha: 1, filter: 'blur(0px)', duration: .7, ease: 'power2.out', delay: .12 });
          gsap.fromTo(nx.querySelector('svg path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: .75, ease: 'power2.inOut', delay: .22 });
          i = next;
          gsap.delayedCall(step, loop);
        });
      });
    });
  };

  /* ---------- 3. Sticky title scroll (char cross-fade) ---------- */
  CW.initStickyTitleScroll = function (scope) {
    scope.querySelectorAll('[data-sticky-title="wrap"]').forEach((wrap) => {
      const headings = Array.from(wrap.querySelectorAll('[data-sticky-title="heading"]'));
      if (CW.reduced || window.innerWidth <= 991) { // mobile/reduced: no pinned scrub — show the final heading statically
        wrap.classList.add('is-reduced');
        headings.forEach((h, s) => {
          gsap.set(h, { visibility: 'visible', display: s === headings.length - 1 ? '' : 'none' });
          const lp = h.querySelector('.last-word svg path'); if (lp) gsap.set(lp, { drawSVG: '100%', opacity: 1 });
        });
        return;
      }
      const master = gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'top 40%', end: 'bottom bottom', scrub: true } });
      headings.forEach((h, s) => {
        h.setAttribute('aria-label', h.textContent);
        const split = new SplitText(h, { type: 'words,chars' });
        split.words.forEach((w) => w.setAttribute('aria-hidden', 'true'));
        gsap.set(h, { visibility: 'visible' });
        const tl = gsap.timeline();
        tl.from(split.chars, { autoAlpha: 0, stagger: { amount: .7, from: 'start' }, duration: .7 });
        if (s < headings.length - 1) tl.to(split.chars, { autoAlpha: 0, stagger: { amount: .7, from: 'end' }, duration: .7 });
        s === 0 ? master.add(tl) : master.add(tl, '-=0.15');
        const lastPath = h.querySelector('.last-word svg path');
        if (lastPath) {
          gsap.fromTo(lastPath, { drawSVG: 0 }, { drawSVG: '100%', scrollTrigger: { trigger: wrap, start: 'bottom bottom+=600px', end: 'bottom 90%', scrub: true } });
          gsap.fromTo(lastPath, { opacity: 0 }, { opacity: 1, scrollTrigger: { trigger: wrap, start: 'bottom bottom+=600px', end: 'bottom bottom+=200px', scrub: true } });
        }
      });
    });
  };

  /* ---------- 4. Scroll-drawn road line ---------- */
  CW.initDrawPathOnScroll = function (scope) {
    const wraps = scope.querySelectorAll('[data-draw-scroll-wrap]');
    wraps.forEach((wrap) => {
      const target = wrap.querySelector('[data-draw-scroll-path]');
      if (!target) return;
      if (CW.reduced) { gsap.set(target, { visibility: 'visible', opacity: 1, drawSVG: '100%' }); return; }
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: wrap, start: 'top 78%', end: 'bottom center', scrub: true, invalidateOnRefresh: true } });
      tl.set(target, { visibility: 'visible' });
      tl.fromTo(target, { drawSVG: 0 }, { drawSVG: '100%', duration: 1 });
      tl.fromTo(target, { opacity: 0 }, { opacity: 1, duration: .3 }, 0);
    });
  };

  /* ---------- 5. USP cards rise on scroll ---------- */
  CW.initUsps = function (scope) {
    scope.querySelectorAll('[data-usp]').forEach((el) => {
      if (CW.reduced) { gsap.set(el, { scale: 1, y: 0, opacity: 1 }); return; }
      gsap.fromTo(el, { scale: .95, y: 28, opacity: .75 }, { y: 0, scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top center', scrub: true } });
    });
  };

  /* ---------- 6. Magnetic buttons ---------- */
  CW.initMagnetic = function (scope) {
    if (window.innerWidth <= 991) return;
    scope.querySelectorAll('[data-magnetic-strength]').forEach((el) => {
      const inner = el.querySelector('[data-magnetic-inner-target]');
      const strength = parseFloat(el.getAttribute('data-magnetic-strength')) || 25;
      const strengthInner = parseFloat(el.getAttribute('data-magnetic-strength-inner')) || strength;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = ((e.clientX - r.left) / el.offsetWidth - .5) * (strength / 16);
        const y = ((e.clientY - r.top) / el.offsetHeight - .5) * (strength / 16);
        gsap.to(el, { x: x + 'em', y: y + 'em', rotate: '0.001deg', ease: 'power4.out', duration: 1.6 });
        if (inner) {
          const ix = ((e.clientX - r.left) / el.offsetWidth - .5) * (strengthInner / 16);
          const iy = ((e.clientY - r.top) / el.offsetHeight - .5) * (strengthInner / 16);
          gsap.to(inner, { x: ix + 'em', y: iy + 'em', ease: 'power4.out', duration: 2 });
        }
      });
      el.addEventListener('mouseleave', () => {
        gsap.to(el, { x: 0, y: 0, ease: 'elastic.out(1, 0.3)', duration: 1.6, clearProps: 'all' });
        if (inner) gsap.to(inner, { x: 0, y: 0, ease: 'elastic.out(1, 0.3)', duration: 2, clearProps: 'all' });
      });
    });
  };

  /* ---------- 7. Momentum / inertia icon hover ---------- */
  CW.initMomentumHover = function (scope) {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const clampBig = gsap.utils.clamp(-1080, 1080);
    const clampRot = gsap.utils.clamp(-60, 60);
    scope.querySelectorAll('[data-momentum-hover-init]').forEach((host) => {
      let lastX = 0, lastY = 0, dx = 0, dy = 0, raf = null;
      host.addEventListener('mousemove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => { dx = e.clientX - lastX; dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY; raf = null; });
      });
      host.querySelectorAll('[data-momentum-hover-element]').forEach((el) => {
        el.addEventListener('mouseenter', (e) => {
          const target = el.querySelector('[data-momentum-hover-target]');
          if (!target) return;
          const { left, top, width, height } = target.getBoundingClientRect();
          const cx = left + width / 2, cy = top + height / 2;
          const gx = e.clientX - cx, gy = e.clientY - cy;
          const cross = (gx * dy - gy * dx) / (Math.hypot(gx, gy) || 1);
          gsap.to(target, { inertia: { x: { velocity: clampBig(30 * dx), end: 0 }, y: { velocity: clampBig(30 * dy), end: 0 }, rotation: { velocity: clampRot(20 * cross), end: 0 }, resistance: 200 } });
        });
      });
    });
  };

  /* ---------- 8. Generic section reveals (IntersectionObserver) ----------
     IO fires reliably for in-view elements right after observe(), using real
     layout — so reveals work on first load AND after every Barba swap, with no
     dependence on ScrollTrigger.refresh() timing. */
  let revealIO = null;
  function revealEl(el) {
    if (el.hasAttribute('data-reveal-stagger')) {
      gsap.to(el.children, { autoAlpha: 1, y: 0, duration: .6, stagger: { amount: .35, from: 'start' }, ease: 'power3.out', overwrite: 'auto' });
    } else if (el.hasAttribute('data-reveal-blur')) {
      const d = parseFloat(el.getAttribute('data-reveal-delay') || '0');
      gsap.to(el, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, delay: d, ease: 'power2.out', overwrite: 'auto' });
    } else {
      const d = parseFloat(el.getAttribute('data-reveal-delay') || '0');
      gsap.to(el, { autoAlpha: 1, y: 0, duration: .7, delay: d, ease: 'power3.out', overwrite: 'auto' });
    }
  }
  CW.initReveals = function (scope) {
    if (CW.reduced) { // show everything instantly, no motion
      scope.querySelectorAll('[data-reveal],[data-reveal-blur]').forEach((el) => gsap.set(el, { autoAlpha: 1, y: 0, filter: 'none' }));
      scope.querySelectorAll('[data-reveal-stagger]').forEach((g) => gsap.set(g.children, { autoAlpha: 1, y: 0 }));
      return;
    }
    if (revealIO) revealIO.disconnect();
    revealIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => { if (e.isIntersecting) { obs.unobserve(e.target); revealEl(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    scope.querySelectorAll('[data-reveal]').forEach((el) => { gsap.set(el, { autoAlpha: 0, y: 34 }); revealIO.observe(el); });
    scope.querySelectorAll('[data-reveal-blur]').forEach((el) => { gsap.set(el, { autoAlpha: 0, y: 16, filter: 'blur(16px)' }); revealIO.observe(el); });
    scope.querySelectorAll('[data-reveal-stagger]').forEach((el) => { gsap.set(el.children, { autoAlpha: 0, y: 34 }); revealIO.observe(el); });
  };

  /* Compose above-the-fold content INSTANTLY (no fade) — called under the curtain
     during a Barba transition so the page is fully built before the curtain lifts
     (prevents the blank flash). Below-the-fold elements stay hidden for scroll-reveal. */
  CW.revealInView = function (scope) {
    const vh = window.innerHeight;
    const show = (els) => gsap.set(els, { autoAlpha: 1, y: 0, filter: 'none' });
    scope.querySelectorAll('[data-reveal],[data-reveal-blur]').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) { show(el); if (revealIO) revealIO.unobserve(el); }
    });
    scope.querySelectorAll('[data-reveal-stagger]').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) { show(el.children); if (revealIO) revealIO.unobserve(el); }
    });
  };

  /* ---------- 9. FAQ accordion ---------- */
  CW.initFaq = function (scope) {
    scope.querySelectorAll('[data-faq]').forEach((item) => {
      const btn = item.querySelector('[data-faq-toggle]');
      const panel = item.querySelector('.faq__a');
      if (!btn || !panel) return;
      btn.addEventListener('click', () => {
        const open = item.classList.contains('is-open');
        // close siblings in the same group
        const group = item.closest('.faq');
        if (group) group.querySelectorAll('[data-faq].is-open').forEach((other) => {
          if (other !== item) { other.classList.remove('is-open'); gsap.to(other.querySelector('.faq__a'), { height: 0, duration: .4, ease: 'power2.inOut' }); }
        });
        if (open) { item.classList.remove('is-open'); gsap.to(panel, { height: 0, duration: .4, ease: 'power2.inOut' }); }
        else { item.classList.add('is-open'); gsap.set(panel, { height: 'auto' }); gsap.from(panel, { height: 0, duration: .45, ease: 'power2.out' }); }
      });
    });
  };

  /* ---------- 10. Count-up stats ---------- */
  CW.initCountUp = function (scope) {
    scope.querySelectorAll('.stat b').forEach((el) => {
      const m = el.textContent.trim().match(/^([^\d]*)([\d,.]+)(.*)$/);
      if (!m) return;
      const prefix = m[1], numStr = m[2], suffix = m[3];
      const target = parseFloat(numStr.replace(/,/g, ''));
      const dec = (numStr.split('.')[1] || '').length;
      const fmt = (v) => prefix + (Math.round(v * 10 ** dec) / 10 ** dec).toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
      if (CW.reduced) { el.textContent = fmt(target); return; }
      el.textContent = fmt(0);
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          obs.unobserve(e.target);
          const o = { v: 0 };
          gsap.to(o, { v: target, duration: 1.7, ease: 'power2.out', onUpdate() { el.textContent = fmt(o.v); }, onComplete() { el.textContent = fmt(target); } });
        });
      }, { threshold: 0.6 });
      io.observe(el);
    });
  };

  /* ---------- master init for a scope (page container) ---------- */
  CW.initScope = function (scope) {
    scope = scope || document;
    CW.initCountUp(scope);
    CW.initDrawRandomUnderline(scope);
    CW.initRotatingText(scope);
    CW.initStickyTitleScroll(scope);
    CW.initDrawPathOnScroll(scope);
    CW.initUsps(scope);
    CW.initMagnetic(scope);
    CW.initMomentumHover(scope);
    CW.initReveals(scope);
    CW.initFaq(scope);
    if (CW.initFalling) CW.initFalling(scope);
  };
})();
