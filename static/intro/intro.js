// Intro animée plein écran : la caméra voyage seule sur la carte, vers par vers,
// puis l'intro s'efface et laisse place au site. Pas de défilement pendant l'intro.
{
  const root = document.documentElement, body = document.body, journey = document.getElementById('journey');
  if (journey) {
    const stage = journey.querySelector('.stage'), verses = [...journey.querySelectorAll('.verse')], hint = document.getElementById('hint');
    const last = STOPS.length - 1, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const LEG = calm ? 3.2 : 4.6, HOLD = 0.34, END = 2.8;   // secondes par étape, part d'arrêt, pause finale
    let opening = null, started = 0, elapsed = 0, seconds = 0, previous = 0, t = 0, finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      journey.classList.add('done');
      body.classList.remove('intro-on');
      scrollTo(0, 0);
      try { sessionStorage.setItem('pelinal-intro', '1'); } catch (e) {}
      setTimeout(() => journey.remove(), 1500);
    };
    // Une seule fois par visite : si on revient sur l'accueil pendant la même session, pas d'intro
    let seen = false;
    try { seen = sessionStorage.getItem('pelinal-intro') === '1'; } catch (e) {}
    if (seen) { journey.remove(); }
    else {
      body.classList.add('intro-on');
      document.getElementById('skip-intro').addEventListener('click', finish);
      // Filet de sécurité : quoi qu'il arrive, le site redevient accessible à la fin prévue de l'intro
      setTimeout(finish, (last * LEG + END + 12) * 1000);
      addEventListener('keydown', (e) => { if (e.key === 'Escape') finish(); });

      const timeline = (s) => {
        const leg = Math.min(last, s / LEG), i = Math.min(last - 1, Math.floor(leg));
        if (calm) return Math.min(last, Math.floor(leg));
        return i + clamp((leg - i - HOLD / 2) / (1 - HOLD));
      };
      const frame = (now) => {
        if (finished) return;
        requestAnimationFrame(frame);
        const delta = Math.min(0.05, (now - previous) / 1000 || 0); previous = now;
        if (started) { elapsed = (now - started) / 1000; if (!calm) seconds += delta; }   // horloge réelle, même si l'écran rame
        t = timeline(elapsed);
        verses.forEach((verse, i) => {
          const shown = clamp(1.65 - Math.abs(t - i) * 4.6); verse.style.opacity = shown; verse.style.visibility = shown > 0.02 ? 'visible' : 'hidden';
          if (i && !calm) verse.style.transform = `translateY(${(1 - shown) * 18}px)`;
        });
        opening?.render(t, seconds);
        if (elapsed > last * LEG + END) finish();
      };
      (async () => {
        try {
          const scene = new Opening(stage.querySelector('canvas'));
          await scene.load('/intro/assets/', (share) => { hint.textContent = share < 1 ? `La carte se déroule : ${Math.round(share * 100)} %` : ''; });
          opening = scene; opening.render(0, 0); root.classList.add('ready');
          stage.querySelector('canvas').addEventListener('webglcontextlost', () => { opening = null; root.classList.add('flat'); });
        } catch (error) { console.error(error); root.classList.add('flat'); }
        hint.textContent = '';
        setTimeout(() => { started = performance.now(); }, 1600);   // laisse le temps de lire le titre
        requestAnimationFrame(frame);
      })();
    }
  }
}
