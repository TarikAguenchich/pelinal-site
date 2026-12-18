// Intro animée : défilement de la caméra sur la carte, vers par vers

{
  const root = document.documentElement, journey = document.getElementById('journey'), stage = journey.querySelector('.stage');
  const verses = [...journey.querySelectorAll('.verse')], play = document.getElementById('play'), hint = document.getElementById('hint'), dots = journey.querySelector('.dots');
  const names = ['Départ', 'Le large', 'Le serpent', 'Les ruines', 'La cité', 'Le château', 'Le blason', 'La carte'], last = STOPS.length - 1;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), HOLD = 0.34;   // share of each leg spent standing still
  let t = 0, playing = false, position = 0, previous = 0, visible = true, opening = null, seconds = 0;

  dots.innerHTML = names.map((name) => `<button type="button" aria-label="${name}"><svg aria-hidden="true" viewBox="0 0 13 18"><path d="M6.500 1L12 9l-5.500 8L1 9z"/></svg></button>`).join('');
  const range = () => journey.offsetHeight - stage.offsetHeight;
  const fromScroll = () => {
    const leg = clamp((scrollY - journey.offsetTop) / range()) * last, i = Math.min(last - 1, Math.floor(leg));
    return i + clamp((leg - i - HOLD / 2) / (1 - HOLD));
  };
  const goTo = (i) => scrollTo({ top: journey.offsetTop + (range() * i) / last, behavior: calm.matches ? 'auto' : 'smooth' });
  [...dots.children].forEach((button, i) => button.addEventListener('click', () => { stop(); goTo(i); }));

  const label = (text, path) => { play.lastElementChild.textContent = text; play.querySelector('path').setAttribute('d', path); };
  function stop() { playing = false; label('Lecture', 'M2 0l10 6L2 12z'); }
  play.addEventListener('click', () => {
    if (playing) return stop();
    if (fromScroll() > last - 0.05) scrollTo(0, 0);
    playing = true; position = fromScroll() > last - 0.05 ? 0 : scrollY; label('Pause', 'M1 0h4v12H1zM7 0h4v12H7z');
  });
  for (const type of ['wheel', 'touchmove', 'keydown']) addEventListener(type, (event) => { if (playing && !(type === 'keydown' && event.target === play)) stop(); }, { passive: true });

  function frame(now) {
    requestAnimationFrame(frame);
    const delta = Math.min(0.05, (now - previous) / 1000); previous = now;
    if (playing) { position += (range() / last) * (delta / 6.2); scrollTo({ top: position, behavior: 'instant' }); if (position >= journey.offsetTop + range()) stop(); }
    if (!visible) return;
    const target = calm.matches ? Math.round(fromScroll()) : fromScroll();
    t = calm.matches || !opening ? target : t + (target - t) * (1 - Math.exp(-delta * 6.5)); if (Math.abs(target - t) < 0.0004) t = target;
    if (!calm.matches) seconds += delta;
    const current = Math.round(t);
    verses.forEach((verse, i) => {
      const shown = clamp(1.65 - Math.abs(t - i) * 4.6); verse.style.opacity = shown; verse.style.visibility = shown > 0.02 ? 'visible' : 'hidden';
      if (i && !calm.matches) verse.style.transform = `translateY(${(1 - shown) * 18}px)`;
    });
    [...dots.children].forEach((button, i) => (i === current ? button.setAttribute('aria-current', 'step') : button.removeAttribute('aria-current')));
    opening?.render(t, seconds);
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(stage);

  (async () => {
    try {
      const scene = new Opening(stage.querySelector('canvas')), ready = hint.textContent;
      await scene.load('/intro/assets/', (share) => { hint.textContent = share < 1 ? `La carte se déroule : ${Math.round(share * 100)} %` : ready; });
      opening = scene; t = calm.matches ? Math.round(fromScroll()) : fromScroll(); opening.render(t, 0); root.classList.add('ready');
      stage.querySelector('canvas').addEventListener('webglcontextlost', () => { opening = null; root.classList.add('flat'); });
    } catch (error) { console.error(error); root.classList.add('flat'); hint.textContent = 'Fais défiler pour découvrir la carte'; }
    requestAnimationFrame(frame);
  })();
}
