// Filtres de la page Actualités.
(() => {
  const buttons = document.querySelectorAll('.filters button');
  const items = document.querySelectorAll('.log li[data-cat]');
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const cat = b.dataset.cat;
      buttons.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      items.forEach((li) => { li.hidden = !!cat && li.dataset.cat !== cat; });
    })
  );
})();
