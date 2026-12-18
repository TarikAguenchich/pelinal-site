// Intro plein écran : c'est le défilement (molette, doigt, clavier) qui fait voyager la caméra
// sur la carte, vers par vers. La page elle-même ne défile pas ; à la fin du voyage, l'intro
// s'efface et on arrive sur le site.
{
  const root = document.documentElement, body = document.body, journey = document.getElementById('journey');
  if (journey) {
    const stage = journey.querySelector('.stage'), verses = [...journey.querySelectorAll('.verse')], hint = document.getElementById('hint');
    const last = STOPS.length - 1, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const HOLD = 0.34, STEP = 900, EXIT = last + 0.7;   // part d'arrêt par étape, pixels de molette par étape, seuil de sortie
    let opening = null, target = 0, t = 0, seconds = 0, previous = 0, finished = false, finishedAt = 0;

    const finish = () => {
      if (finished) return;
      finished = true;
      finishedAt = performance.now();
      journey.classList.add('done');
      body.classList.remove('intro-on');
      scrollTo(0, 0);
      try { sessionStorage.setItem('pelinal-intro', '1'); } catch (e) {}
      setTimeout(() => { journey.remove(); scrollTo(0, 0); }, 1500);
    };
    // Une seule fois par visite : en revenant sur l'accueil pendant la même session, pas d'intro
    let seen = false;
    try { seen = sessionStorage.getItem('pelinal-intro') === '1'; } catch (e) {}
    if (seen) journey.remove();
    else {
      body.classList.add('intro-on');
      document.getElementById('skip-intro').addEventListener('click', finish);
      // Barre d'avancement : un losange par étape, cliquable
      const dots = journey.querySelector('.dots');
      const names = ['Départ', 'Le large', 'Le serpent', 'Les ruines', 'La cité', 'Le château', 'Le blason', 'La carte'];
      dots.innerHTML = names.map((name) => `<button type="button" aria-label="${name}"><svg aria-hidden="true" viewBox="0 0 13 18"><path d="M6.5 1L12 9l-5.5 8L1 9z"/></svg></button>`).join('');
      const marks = [...dots.children];
      marks.forEach((button, i) => button.addEventListener('click', () => { target = i; }));

      const move = (pixels) => {
        if (finished) return;
        target = Math.max(0, target + pixels / STEP);
        if (target >= EXIT) finish();
      };
      // Après la sortie, on absorbe l'élan de la molette un court instant pour arriver en haut du site
      const settling = () => finished && performance.now() - finishedAt < 1400;
      addEventListener('wheel', (e) => {
        if (settling()) return e.preventDefault();
        if (!finished) { e.preventDefault(); move(e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY); }
      }, { passive: false });
      let touchY = null;
      addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
      addEventListener('touchmove', (e) => {
        if (settling()) return e.preventDefault();
        if (finished || touchY === null) return;
        e.preventDefault();
        const y = e.touches[0].clientY; move((touchY - y) * 2.2); touchY = y;
      }, { passive: false });
      addEventListener('keydown', (e) => {
        if (finished) return;
        if (e.key === 'Escape') return finish();
        const steps = { ArrowDown: 0.25, PageDown: 1, ' ': 1, ArrowUp: -0.25, PageUp: -1 };
        if (e.key in steps) { e.preventDefault(); move(steps[e.key] * STEP); }
      });

      // Position sur le trajet, avec un temps d'arrêt sur chaque étape
      const leg = (v) => {
        const p = Math.min(last, v), i = Math.min(last - 1, Math.floor(p));
        return calm ? Math.round(p) : i + clamp((p - i - HOLD / 2) / (1 - HOLD));
      };
      const frame = (now) => {
        if (finished) return;
        requestAnimationFrame(frame);
        const delta = Math.min(0.05, (now - previous) / 1000 || 0); previous = now;
        const goal = leg(target);
        t = calm || !opening ? goal : t + (goal - t) * (1 - Math.exp(-delta * 6.5));
        if (Math.abs(goal - t) < 0.0004) t = goal;
        if (!calm) seconds += delta;
        verses.forEach((verse, i) => {
          const shown = clamp(1.65 - Math.abs(t - i) * 4.6); verse.style.opacity = shown; verse.style.visibility = shown > 0.02 ? 'visible' : 'hidden';
          if (i && !calm) verse.style.transform = `translateY(${(1 - shown) * 18}px)`;
        });
        const current = Math.round(t);
        marks.forEach((button, i) => (i === current ? button.setAttribute('aria-current', 'step') : button.removeAttribute('aria-current')));
        opening?.render(t, seconds);
      };
      (async () => {
        try {
          const scene = new Opening(stage.querySelector('canvas')), ready = hint.textContent;
          await scene.load('/intro/assets/', (share) => { hint.textContent = share < 1 ? `La carte se déroule : ${Math.round(share * 100)} %` : ready; });
          opening = scene; opening.render(0, 0); root.classList.add('ready');
          stage.querySelector('canvas').addEventListener('webglcontextlost', () => { opening = null; root.classList.add('flat'); });
        } catch (error) { console.error(error); root.classList.add('flat'); hint.textContent = 'Fais défiler pour découvrir la carte'; }
        requestAnimationFrame(frame);
      })();
    }
  }
}
