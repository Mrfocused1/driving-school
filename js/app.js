/* =========================================================
   Clearway — app bootstrap
   Lenis smooth scroll + GSAP register + nav + Barba transitions
   ========================================================= */
gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText, InertiaPlugin, CustomEase);

/* ---------- prefers-reduced-motion ---------- */
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
window.Clearway = window.Clearway || {};
window.Clearway.reduced = REDUCED;

/* ---------- Lenis smooth scroll (native scroll under reduced-motion) ---------- */
const lenis = new Lenis({ lerp: REDUCED ? 1 : 0.1, wheelMultiplier: 1, smoothWheel: !REDUCED, touchMultiplier: REDUCED ? 1 : 1.2 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
window.lenis = lenis;

/* ---------- Nav behaviour ---------- */
function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const toggle = nav.querySelector('.nav__toggle');
  let lastY = 0;
  lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('is-scrolled', scroll > 40);
    if (scroll > 400 && scroll > lastY + 4) nav.classList.add('is-hidden');
    else if (scroll < lastY - 4) nav.classList.remove('is-hidden');
    lastY = scroll;
  });
  if (toggle) {
    const menuItems = nav.querySelectorAll('.nav__menu .nav__links a, .nav__menu .nav__cta');
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      if (open) {
        lenis.stop();
        gsap.fromTo(menuItems, { y: 44, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, stagger: 0.07, duration: .5, ease: 'power3.out', delay: .15, overwrite: true });
      } else { lenis.start(); }
    });
    nav.querySelectorAll('.nav__menu a').forEach((a) =>
      a.addEventListener('click', () => { nav.classList.remove('is-open'); lenis.start(); })
    );
  }
}

function setActiveNav(ns) {
  document.querySelectorAll('.nav__links a').forEach((a) => {
    a.classList.toggle('is-active', a.dataset.nav === ns);
  });
}

/* ---------- Clean up ScrollTriggers between pages ---------- */
function killScroll() {
  ScrollTrigger.getAll().forEach((t) => t.kill());
}

/* ---------- Per-page mount ---------- */
function mount(container, namespace) {
  if (window.Clearway.destroyFalling) window.Clearway.destroyFalling();
  if (window.Clearway.injectLogos) window.Clearway.injectLogos(container);
  killScroll();
  window.Clearway.initScope(container);
  setActiveNav(namespace);
  // Refresh once now, then again after layout/paint settles. After a Barba
  // container swap the new DOM isn't measured yet, so a single synchronous
  // refresh leaves above-the-fold reveals stuck at opacity:0 — the second
  // refresh on the next frame fires their (already in-view) triggers.
  ScrollTrigger.refresh();
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    window.Clearway.revealInView(container);
  });
}

/* ---------- Page-transition curtain ---------- */
const curtain = document.querySelector('.transition');
let curtainMark = curtain ? curtain.querySelector('.transition__mark') : null;

function coverIn() {
  const tl = gsap.timeline();
  tl.set(curtain, { transformOrigin: 'bottom', borderRadius: '40% 40% 0 0' })
    .to(curtain, { y: '0%', duration: .55, ease: 'power3.inOut' })
    .to(curtain, { borderRadius: '0% 0% 0 0', duration: .25, ease: 'power2.out' }, '-=0.2')
    .to(curtainMark, { autoAlpha: 1, scale: 1, duration: .3, ease: 'power2.out' }, '-=0.35');
  return tl;
}
function revealOut() {
  const tl = gsap.timeline();
  tl.to(curtainMark, { autoAlpha: 0, scale: .7, duration: .25, ease: 'power2.in' })
    .set(curtain, { transformOrigin: 'top', borderRadius: '0 0 40% 40%' })
    .to(curtain, { y: '-100%', duration: .6, ease: 'power3.inOut' }, '-=0.05')
    .set(curtain, { y: '100%', borderRadius: '40% 40% 0 0' });
  return tl;
}

/* ---------- Boot ---------- */
function boot() {
  initNav();
  // inject the brand logo into the curtain (yellow → ink theme) and everywhere else
  if (curtain && window.Clearway.LOGO_SVG) {
    curtain.innerHTML = '<div class="transition__mark">' + window.Clearway.LOGO_SVG + '</div>';
    curtainMark = curtain.querySelector('.transition__mark');
  }
  if (window.Clearway.injectLogos) window.Clearway.injectLogos(document); // nav + initial footer
  // the nav is persistent (outside the Barba container) so its hover/magnetic
  // effects must be wired up once here, not in the per-page initScope().
  const nav = document.querySelector('.nav');
  if (nav) {
    window.Clearway.initDrawRandomUnderline(nav);
    window.Clearway.initMagnetic(nav);
  }
  if (curtainMark) gsap.set(curtainMark, { autoAlpha: 0, scale: .7 });

  // first-load: page is under a covering curtain → reveal it
  gsap.set(curtain, { y: '0%' });
  const container = document.querySelector('[data-barba="container"]') || document.body;
  const ns = container.getAttribute('data-barba-namespace') || 'home';
  mount(container, ns);
  requestAnimationFrame(() => revealOut());

  // Barba page transitions
  if (window.barba) {
    barba.init({
      timeout: 8000,
      transitions: [{
        name: 'curtain',
        async leave() { lenis.stop(); await coverIn(); },
        enter() { /* container swapped */ },
        async afterEnter(data) {
          const c = data.next.container;
          mount(c, c.getAttribute('data-barba-namespace') || 'home');
          // wait two frames so the swapped-in container is fully laid out.
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          // Reset scroll to the TOP. Lenis must be running for scrollTo to stick —
          // calling it while stopped (from leave) is ignored, then start() restores
          // the old position. So: start lenis first, then force-scroll to 0.
          lenis.start();
          lenis.scrollTo(0, { immediate: true, force: true });
          window.scrollTo(0, 0);
          ScrollTrigger.refresh();
          window.Clearway.revealInView(c); // compose above-the-fold under the curtain
          await revealOut();
          window.Clearway.revealInView(c); // backup once curtain is gone
        }
      }]
    });
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
