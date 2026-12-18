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

  // Accueil : le livre de Pélinal — pages qui se tournent, texte écrit à la plume
  const book = document.querySelector('[data-book]');
  if (book) {
    const spread = book.querySelector('.book-spread');
    const leftEl = book.querySelector('[data-left]');
    const rightEl = book.querySelector('[data-right]');
    const leaf = book.querySelector('.leaf');
    const leafFront = leaf.querySelector('.leaf-front .page-inner');
    const leafBack = leaf.querySelector('.leaf-back .page-inner');
    const quill = book.querySelector('.quill');
    const prevBtn = book.querySelector('.page-turn.prev');
    const nextBtn = book.querySelector('.page-turn.next');
    const marks = [...book.querySelectorAll('.book-marks button')];
    const chapters = [...book.querySelectorAll('[data-chapter]')].map((c) => ({
      left: c.querySelector('[data-l]').innerHTML,
      right: c.querySelector('[data-r]').innerHTML,
    }));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const narrow = () => matchMedia('(max-width: 760px)').matches;
    let current = 0;
    let busy = false;
    let pending = null;
    let token = 0;
    let auto = true;
    let autoTimer = null;
    let visible = false;
    let started = false;

    if (reduced) book.classList.add('static');

    // Découpe le texte en lettres (mots insécables) pour l'écriture lettre à lettre
    const prepare = (root) => {
      const p = root.querySelector('.quill-text');
      if (!p || p.dataset.ready) return p;
      const words = p.textContent.trim().split(/\s+/);
      p.innerHTML = words
        .map((w) => `<span class="w">${[...w].map((ch) => `<span class="c">${ch}</span>`).join('')}</span>`)
        .join(' ');
      p.dataset.ready = '1';
      return p;
    };

    const placeQuill = (ch) => {
      const s = spread.getBoundingClientRect();
      const r = ch.getBoundingClientRect();
      const q = quill.offsetWidth;
      const x = r.right - s.left - q * 0.03;
      const y = r.bottom - s.top - q * 0.97 - r.height * 0.18;
      const wobble = Math.sin(Date.now() / 70) * 4;
      quill.style.transform = `translate(${x}px, ${y}px) rotate(${wobble}deg)`;
    };

    const write = (root) => {
      const my = ++token;
      const p = prepare(root);
      if (!p) return;
      const chars = [...p.querySelectorAll('.c')];
      if (reduced) {
        chars.forEach((c) => c.classList.add('on'));
        scheduleAuto();
        return;
      }
      chars.forEach((c) => c.classList.remove('on'));
      quill.classList.add('on');
      let i = 0;
      const step = () => {
        if (my !== token) return;
        if (i >= chars.length) {
          quill.classList.remove('on');
          scheduleAuto();
          return;
        }
        const c = chars[i++];
        c.classList.add('on');
        placeQuill(c);
        const t = c.textContent;
        const delay = /[.!?]/.test(t) ? 320 : /[,;:]/.test(t) ? 160 : i === 1 ? 260 : 12 + Math.random() * 20;
        // un espace entre deux mots : petite pause supplémentaire
        const endOfWord = c === c.parentNode.lastElementChild;
        setTimeout(step, delay + (endOfWord ? 40 : 0));
      };
      step();
    };

    const finishWriting = () => {
      token++;
      quill.classList.remove('on');
      rightEl.querySelectorAll('.c').forEach((c) => c.classList.add('on'));
    };

    const updateUi = () => {
      prevBtn.disabled = current === 0;
      nextBtn.disabled = current === chapters.length - 1;
      marks.forEach((m, i) => m.classList.toggle('active', i === current));
    };

    const scheduleAuto = () => {
      clearTimeout(autoTimer);
      if (!auto || current >= chapters.length - 1) return;
      autoTimer = setTimeout(() => {
        if (auto && visible) go(current + 1);
        else scheduleAuto();
      }, 4500);
    };

    const afterTurn = () => {
      if (pending !== null && pending !== current) {
        const t = pending;
        pending = null;
        go(t);
      } else {
        pending = null;
        write(rightEl);
      }
    };

    const go = (target) => {
      if (target < 0 || target >= chapters.length) return;
      if (busy) {
        pending = target;
        return;
      }
      if (target === current) return;
      clearTimeout(autoTimer);
      finishWriting();
      busy = true;
      const from = current;
      current = target;
      updateUi();
      const next = chapters[target];

      if (reduced || narrow()) {
        book.classList.add('fading');
        setTimeout(() => {
          leftEl.innerHTML = next.left;
          rightEl.innerHTML = next.right;
          book.classList.remove('fading');
          busy = false;
          afterTurn();
        }, reduced ? 0 : 450);
        return;
      }

      const forward = target > from;
      leaf.className = `leaf ${forward ? 'fwd' : 'bwd'}`;
      if (forward) {
        leafFront.innerHTML = rightEl.innerHTML;
        leafBack.innerHTML = next.left;
        rightEl.innerHTML = next.right;
        prepare(rightEl);
      } else {
        leafFront.innerHTML = leftEl.innerHTML;
        leafBack.innerHTML = next.right;
        leftEl.innerHTML = next.left;
        prepare(leafBack).querySelectorAll('.c').forEach((c) => c.classList.add('on'));
      }
      leaf.getBoundingClientRect();
      leaf.classList.add('go');
      const done = () => {
        leaf.removeEventListener('transitionend', done);
        if (forward) leftEl.innerHTML = next.left;
        else rightEl.innerHTML = next.right;
        leaf.className = 'leaf';
        busy = false;
        afterTurn();
      };
      leaf.addEventListener('transitionend', done);
    };

    const user = (fn) => () => {
      auto = false;
      clearTimeout(autoTimer);
      fn();
    };
    nextBtn.addEventListener('click', user(() => go(current + 1)));
    prevBtn.addEventListener('click', user(() => go(current - 1)));
    marks.forEach((m, i) => m.addEventListener('click', user(() => go(i))));
    book.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') user(() => go(current + 1))();
      if (e.key === 'ArrowLeft') user(() => go(current - 1))();
    });

    // La page est vierge jusqu'à ce que le livre soit visible, puis la plume commence
    prepare(rightEl);
    updateUi();
    new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !started) {
          started = true;
          setTimeout(() => write(rightEl), 500);
        }
      },
      { threshold: 0.45 }
    ).observe(book);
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
