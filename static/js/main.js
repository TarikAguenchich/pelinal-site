// Pélinal RP · interactions du site public
(function () {
  const body = document.body;

  // Écran de chargement
  const done = () => body.classList.add('loaded');
  if (document.readyState === 'complete') done();
  else window.addEventListener('load', done);
  setTimeout(done, 2500);

  // En-tête qui se fige au défilement
  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu mobile
  const burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', () => {
      const open = body.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', open);
    });
    document.querySelectorAll('.main-nav a').forEach((a) =>
      a.addEventListener('click', () => body.classList.remove('nav-open'))
    );
  }

  // Apparition des sections
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    items.forEach((el) => io.observe(el));
  } else items.forEach((el) => el.classList.add('visible'));

  // Cartes en verre : halo qui suit la souris + légère inclinaison 3D
  if (matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.glass').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
        card.style.setProperty('--ry', `${(x - 0.5) * 8}deg`);
        card.style.setProperty('--rx', `${(0.5 - y) * 8}deg`);
      });
      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // Page Actualités : filtres par catégorie + pagination (9 par page)
  const newsPage = document.querySelector('.news-page');
  if (newsPage) {
    const perPage = parseInt(newsPage.dataset.perPage, 10) || 9;
    const cards = [...newsPage.querySelectorAll('.card')];
    const pager = newsPage.querySelector('.pagination');
    const filterBtns = [...newsPage.querySelectorAll('.filters button')];
    const params = new URLSearchParams(location.search);
    let cat = params.get('categorie') || '';
    let page = parseInt(params.get('page'), 10) || 1;

    const render = () => {
      const list = cards.filter((c) => !cat || c.dataset.cat === cat);
      const pages = Math.max(1, Math.ceil(list.length / perPage));
      page = Math.min(Math.max(1, page), pages);
      cards.forEach((c) => (c.hidden = true));
      list.slice((page - 1) * perPage, page * perPage).forEach((c) => (c.hidden = false));
      filterBtns.forEach((b) => b.classList.toggle('active', b.dataset.cat === cat));
      pager.hidden = pages < 2;
      pager.innerHTML = Array.from({ length: pages }, (_, i) =>
        `<button type="button" data-page="${i + 1}" class="${i + 1 === page ? 'active' : ''}">${i + 1}</button>`
      ).join('');
      const q = new URLSearchParams();
      if (cat) q.set('categorie', cat);
      if (page > 1) q.set('page', page);
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
    };
    filterBtns.forEach((b) => b.addEventListener('click', () => { cat = b.dataset.cat; page = 1; render(); }));
    pager.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      page = parseInt(b.dataset.page, 10);
      render();
      newsPage.scrollIntoView({ behavior: 'smooth' });
    });
    render();
  }

  // Accueil : les feuillets se déplient, puis le texte s'encre mot à mot
  const inkTargets = [...document.querySelectorAll('.ink-write')];
  const sheets = [...document.querySelectorAll('.folio-sheet')];
  if (inkTargets.length || sheets.length) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    inkTargets.forEach((p) => {
      p.innerHTML = p.textContent
        .trim()
        .split(/\s+/)
        .map((w) => `<span class="wd">${w}</span>`)
        .join(' ');
    });
    const timers = new Map();
    const ink = (p, delay) => {
      const words = [...p.querySelectorAll('.wd')];
      if (reduced) return words.forEach((w) => w.classList.add('on'));
      timers.set(p, words.map((w, i) => setTimeout(() => w.classList.add('on'), delay + i * 55)));
    };
    const reset = (p) => {
      (timers.get(p) || []).forEach(clearTimeout);
      p.querySelectorAll('.wd').forEach((w) => w.classList.remove('on'));
    };
    // L'animation se rejoue à chaque fois que la zone revient à l'écran
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const sheet = e.target.classList.contains('folio-sheet');
          const p = sheet ? e.target.querySelector('.ink-write') : e.target;
          if (e.isIntersecting && e.intersectionRatio >= 0.3) {
            if (e.target.dataset.shown) return;
            e.target.dataset.shown = '1';
            if (sheet) {
              e.target.classList.add('visible');
              const d = parseFloat(getComputedStyle(e.target).getPropertyValue('--d')) || 0;
              ink(p, d * 1000 + 700);
            } else ink(p, 150);
          } else if (!e.isIntersecting && e.target.dataset.shown && !reduced) {
            delete e.target.dataset.shown;
            if (sheet) e.target.classList.remove('visible');
            reset(p);
          }
        }),
      { threshold: [0, 0.3] }
    );
    sheets.forEach((s) => io.observe(s));
    inkTargets.filter((p) => !p.closest('.folio-sheet')).forEach((p) => io.observe(p));
  }

  // Carte de Cyrodiil : on la parcourt en faisant défiler la page (scrollytelling)
  const pageMap = document.querySelector('.page-map');
  if (pageMap) {
    const img = pageMap.querySelector('img');
    const ratio = 720 / 1180;
    // Étapes du voyage : [x, y] en fraction de la carte, et zoom
    const stops = [
      [0.3, 0.42, 1],
      [0.56, 0.47, 1.2],
      [0.6, 0.27, 1.1],
      [0.9, 0.48, 1.15],
      [0.7, 0.8, 1.2],
      [0.84, 0.78, 1.05],
    ];
    const ease = (t) => t * t * (3 - 2 * t);
    const hero = document.querySelector('.hero');
    let cur = null;
    let base = 0;
    const size = () => {
      base = Math.max(innerWidth * 1.7, (innerHeight * 1.7) / ratio);
      img.style.width = `${base}px`;
    };
    const target = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const p = Math.min(1, Math.max(0, scrollY / max)) * (stops.length - 1);
      const i = Math.min(stops.length - 2, Math.floor(p));
      const t = ease(p - i);
      const [x0, y0, z0] = stops[i];
      const [x1, y1, z1] = stops[i + 1];
      return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t];
    };
    const apply = ([fx, fy, z]) => {
      const w = base * z;
      const h = w * ratio;
      const tx = Math.min(0, Math.max(innerWidth - w, innerWidth / 2 - fx * w));
      const ty = Math.min(0, Math.max(innerHeight - h, innerHeight / 2 - fy * h));
      img.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${z})`;
    };
    const tick = () => {
      const t = target();
      if (!cur) cur = t;
      else cur = cur.map((v, i) => v + (t[i] - v) * 0.08);
      apply(cur);
      if (hero) pageMap.classList.toggle('is-hero', scrollY < hero.offsetHeight * 0.55);
      requestAnimationFrame(tick);
    };
    size();
    addEventListener('resize', size);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply(stops[0]);
      if (hero) pageMap.classList.add('is-hero');
    } else tick();
  }

  // Page Jouer : la ligne de quête se remplit au défilement et allume chaque étape
  const quest = document.querySelector('.quest');
  if (quest) {
    const line = quest.querySelector('.quest-line');
    const steps = [...quest.querySelectorAll('.quest-step')];
    const update = () => {
      const r = line.getBoundingClientRect();
      const target = window.innerHeight * 0.75;
      const pct = Math.max(0, Math.min(1, (target - r.top) / r.height));
      line.style.setProperty('--progress', `${pct * 100}%`);
      const head = r.top + pct * r.height;
      steps.forEach((st) => {
        const node = st.querySelector('.quest-node').getBoundingClientRect();
        if (head >= node.top + node.height / 2 - 4) st.classList.add('lit');
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // Braises qui s'élèvent dans le hero
  const canvas = document.querySelector('.embers');
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let w, h, dpr;
  const embers = [];
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const spawn = (initial) => ({
    x: Math.random() * w,
    y: initial ? Math.random() * h : h + 10,
    r: Math.random() * 1.8 + 0.4,
    vy: Math.random() * 0.6 + 0.25,
    vx: (Math.random() - 0.5) * 0.3,
    life: Math.random() * Math.PI * 2,
    hue: Math.random() < 0.6 ? '233,215,174' : '255,190,140',
  });
  resize();
  window.addEventListener('resize', resize);
  const count = Math.round(Math.min(70, w / 18));
  for (let i = 0; i < count; i++) embers.push(spawn(true));

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  (function tick() {
    if (visible) {
      ctx.clearRect(0, 0, w, h);
      embers.forEach((p, i) => {
        p.life += 0.02;
        p.y -= p.vy;
        p.x += p.vx + Math.sin(p.life) * 0.25;
        const alpha = Math.max(0, Math.min(1, p.y / h)) * (0.55 + Math.sin(p.life * 2) * 0.35);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue},${alpha})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = `rgba(${p.hue},${alpha})`;
        ctx.fill();
        if (p.y < -10) embers[i] = spawn(false);
      });
    }
    requestAnimationFrame(tick);
  })();
})();
