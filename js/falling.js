/* =========================================================
   Clearway — falling & draggable road signs (Matter.js)
   Ported from the decoded samenveiligonderweg.nl falling-objects module:
   gravity 2.25, sprite textures on physics bodies, containing walls,
   MouseConstraint for drag/throw. Bodies drop in when scrolled into view.
   ========================================================= */
(function () {
  const CW = (window.Clearway = window.Clearway || {});
  let active = null;

  CW.destroyFalling = function () {
    if (!active) return;
    const M = window.Matter;
    try {
      if (active.runner) M.Runner.stop(active.runner);
      if (active.render) { M.Render.stop(active.render); if (active.render.canvas) active.render.canvas.remove(); active.render.textures = {}; }
      if (active.engine) { M.World.clear(active.engine.world, false); M.Engine.clear(active.engine); }
      window.removeEventListener('resize', active.onResize);
      if (active.io) active.io.disconnect();
    } catch (e) {}
    active = null;
  };

  CW.initFalling = function (scope) {
    const target = scope.querySelector('#canvas-target');
    if (!target) return;
    let textures = [];
    try { textures = JSON.parse(target.dataset.textures || '[]'); } catch (e) {}
    if (!textures.length) return;

    // reduced-motion / no Matter: show a calm static row of signs (no physics)
    if (CW.reduced || !window.Matter) {
      target.classList.add('signs-static');
      target.innerHTML = textures.map((t) => `<img src="${t.url}" alt="" loading="lazy" decoding="async">`).join('');
      return;
    }
    CW.destroyFalling();
    const { Engine, Render, Runner, Bodies, Body, Composite, Mouse, MouseConstraint } = window.Matter;

    function columns() {
      if (window.matchMedia('(min-width: 992px)').matches) return 9;
      if (window.matchMedia('(min-width: 768px)').matches) return 7;
      if (window.matchMedia('(min-width: 480px)').matches) return 6;
      return 5;
    }

    const engine = Engine.create();
    engine.world.gravity.y = 2.25;

    let W = target.clientWidth, H = target.clientHeight;
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    const render = Render.create({
      element: target, engine,
      options: { background: 'transparent', wireframes: false, width: W, height: H, pixelRatio: pr }
    });
    Render.run(render);
    const runner = Runner.create();
    Runner.run(runner, engine);

    let walls = [];
    function buildWalls() {
      Composite.remove(engine.world, walls);
      const t = 240;
      walls = [
        Bodies.rectangle(W / 2, H + t / 2 - 1, W + t * 2, t, { isStatic: true, render: { visible: false } }), // floor
        Bodies.rectangle(-t / 2 + 1, H / 2, t, H * 4, { isStatic: true, render: { visible: false } }),        // left
        Bodies.rectangle(W + t / 2 - 1, H / 2, t, H * 4, { isStatic: true, render: { visible: false } })      // right
      ];
      Composite.add(engine.world, walls);
    }
    buildWalls();

    // drag / throw
    const mouse = Mouse.create(render.canvas);
    try { mouse.element.removeEventListener('wheel', mouse.mousewheel); mouse.element.removeEventListener('DOMMouseScroll', mouse.mousewheel); } catch (e) {}
    const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } });
    Composite.add(engine.world, mc);
    render.mouse = mouse;

    const loadDim = (url) => new Promise((res) => {
      const img = new Image();
      img.onload = () => res({ nw: img.naturalWidth || 1, nh: img.naturalHeight || 1 });
      img.onerror = () => res({ nw: 1, nh: 1 });
      img.src = url;
    });

    function baseSize() {
      const raw = W / columns();
      // smaller signs on phones so there's space between them to grab & drag
      if (W < 768) return Math.max(38, raw * 0.6);
      return Math.max(54, raw);
    }

    async function drop(item) {
      const { nw, nh } = await loadDim(item.url);
      const ar = nw / nh || 1;
      const base = baseSize();
      let w, h;
      if (ar >= 1) { w = base; h = base / ar; } else { w = base * ar; h = base; }
      const x = Math.random() * (W - w) + w / 2;
      const y = -h - Math.random() * H * 0.7;
      const opts = {
        restitution: 0.5, friction: 0.45, frictionAir: 0.01,
        angle: (Math.random() - 0.5) * 0.5,
        render: { sprite: { texture: item.url, xScale: w / nw, yScale: h / nh } }
      };
      let body;
      switch (item.shape) {
        case 'square':    body = Bodies.rectangle(x, y, w, h, { ...opts, chamfer: { radius: 0.12 * Math.min(w, h) } }); break;
        case 'rectangle': body = Bodies.rectangle(x, y, w, h, { ...opts, chamfer: { radius: 0.06 * Math.min(w, h) } }); break;
        case 'triangle':  body = Bodies.polygon(x, y, 3, Math.max(w, h) / 1.7, { ...opts, chamfer: { radius: 0.06 * w } }); break;
        case 'round':
        default:          body = Bodies.circle(x, y, Math.min(w, h) / 2, opts); break;
      }
      Composite.add(engine.world, body);
    }

    const TOTAL = window.innerWidth < 768 ? 8 : 18;
    let dropped = false;
    function rain() {
      if (dropped) return; dropped = true;
      for (let i = 0; i < TOTAL; i++) {
        const item = textures[i % textures.length];
        setTimeout(() => drop(item), i * 150 + Math.random() * 80);
      }
    }
    // IntersectionObserver is independent of ScrollTrigger's refresh cycle, so the
    // drop fires reliably on first load AND after Barba page transitions.
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { rain(); io.disconnect(); } });
    }, { threshold: 0.12 });
    io.observe(target);

    function onResize() {
      W = target.clientWidth; H = target.clientHeight;
      render.canvas.width = W * pr; render.canvas.height = H * pr;
      render.options.width = W; render.options.height = H;
      Render.setPixelRatio(render, pr);
      buildWalls();
    }
    window.addEventListener('resize', onResize);

    active = { engine, render, runner, onResize, io, rain };
    window.__falling = active;
  };
})();
