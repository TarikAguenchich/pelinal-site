// Gabarits HTML du site (rendu côté serveur, sans moteur de template).
const { esc, render } = require('./markdown');
const config = require('../config.json');

// Version des fichiers CSS/JS : change à chaque démarrage pour forcer le navigateur à recharger
const V = Date.now().toString(36);

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

const thumb = (a) => a.thumbnail || '/img/placeholder.svg';

const excerptOf = (a, n = 170) => {
  if (a.excerpt) return a.excerpt;
  const plain = String(a.content || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#*_>`~-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > n ? plain.slice(0, n).replace(/\s\S*$/, '') + '…' : plain;
};

const discordIcon = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.61 1.25a18.27 18.27 0 0 0-5.49 0 12.6 12.6 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.88 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-1.99a.08.08 0 0 0-.04-.1 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1 0-.12l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08 0l.37.3a.08.08 0 0 1 0 .12c-.6.35-1.22.65-1.88.9a.08.08 0 0 0-.04.1c.36.7.78 1.36 1.23 1.99a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.05c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03zM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42zm7.97 0c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42z"/></svg>`;

// ---------------------------------------------------------------- Layout
function layout({ title, description, body, page = '', ogImage, bodyClass = '', intro = '' }) {
  const fullTitle = title ? `${title} · ${config.siteName}` : `${config.siteName} · ${config.tagline}`;
  const nav = [
    ['/', 'Accueil', 'home'],
    ['/jouer', 'Jouer', 'jouer'],
    ['/actualites', 'Actualités', 'news'],
    ['/jouer#launcher', 'Launcher', 'launcher'],
  ];
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || config.tagline)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description || config.tagline)}">
<meta property="og:image" content="${esc(ogImage || '/img/og.png')}">
<meta name="theme-color" content="#dcc494">
<link rel="icon" href="/img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=EB+Garamond:ital,wght@0,400;0,500;0,700;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/style.css?v=${V}">${
  intro
    ? `
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Almendra:wght@400;700&family=Metamorphous&display=swap">
<link rel="stylesheet" href="/intro/intro.css?v=${V}">`
    : ''
}
</head>
<body class="${bodyClass}${intro ? ' has-intro' : ''}">
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="burn" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="70"/></filter>
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="3" seed="11" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -16 11.4" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="w"/><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4" result="g"/><feDisplacementMap in="w" in2="g" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
<div class="page-map" aria-hidden="true"></div>
<div class="edges-wrap" aria-hidden="true"><div class="edges"></div></div>
<div class="loader" aria-hidden="true"><img src="/img/da-helmet-red.svg" alt=""></div>
${intro}
<header class="site-header">
  <a class="brand" href="/"><img src="/img/da-helmet-red.svg" alt=""><span>Pélinal</span></a>
  <button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
  <nav class="main-nav">
    ${nav
      .map(([href, label, key]) => `<a href="${href}"${page === key ? ' class="active"' : ''}>${label}</a>`)
      .join('')}
    <a class="nav-discord" href="${esc(config.discordUrl)}" target="_blank" rel="noopener" aria-label="Rejoindre le Discord" title="Rejoindre le Discord"><img src="/img/discord.svg?v=${V}" alt="Discord"></a>
  </nav>
</header>
<main>
${body}
</main>
<footer class="site-footer">
  <div class="footer-inner">
    <img class="footer-rule" src="/img/da-divider.svg" alt="">
    <a class="footer-brand" href="/"><img src="/img/da-helmet-red.svg" alt="Pélinal RP"><span>Pélinal&nbsp;RP</span></a>
    <nav class="footer-links">
      <a href="/jouer">Jouer</a>
      <a href="/actualites">Actualités</a>
      <a href="/jouer#launcher">Launcher</a>
      <a class="footer-discord" href="${esc(config.discordUrl)}" target="_blank" rel="noopener" aria-label="Discord" title="Discord"><img src="/img/discord.svg?v=${V}" alt="Discord"></a>
    </nav>
    <p class="disclaimer">Pélinal RP est un projet communautaire non officiel, sans lien avec Bethesda Softworks ni ZeniMax Media.
    The Elder Scrolls et Oblivion sont des marques déposées de ZeniMax Media Inc.</p>
    <p class="copy">© ${new Date().getFullYear()} Pélinal RP · Tous droits réservés</p>
  </div>
</footer>
${intro ? `<script src="/intro/scene.js?v=${V}"></script>
<script src="/intro/intro.js?v=${V}"></script>
` : ''}<script src="/js/main.js?v=${V}" defer></script>
</body>
</html>`;
}

// ---------------------------------------------------------------- Composants
function articleCard(a) {
  return `<a class="card" href="/actualites/${esc(a.slug)}">
  <div class="card-media"><img src="${esc(thumb(a))}" alt="" loading="lazy"></div>
  <div class="card-body">
    <div class="card-meta"><span class="tag">${esc(a.category)}</span><time datetime="${esc(a.createdAt)}">${fmtDate(a.createdAt)}</time></div>
    <h3>${esc(a.title)}</h3>
    <p>${esc(excerptOf(a))}</p>
    <span class="read-more">Lire la suite</span>
  </div>
</a>`;
}

const divider = `<img class="rule" src="/img/da-divider.svg" alt="" aria-hidden="true">`;
const emblem = (sun = true, tone = 'red') => `<div class="emblem" aria-hidden="true">${sun ? '<img class="sun" src="/img/da-sun.svg" alt="">' : ''}<img class="helmet${tone === 'red' ? ' worn' : ''}" src="/img/da-helmet-${tone === 'red' ? 'cream' : tone}.svg" alt=""></div>`;


// Chapitres du livre de l'accueil (page gauche : enluminure, page droite : texte écrit à la plume)
const chapterData = [
  ['Prologue', '✠', 'Cyrodiil vous attend', 'Que ta légende s\u2019écrive à l\u2019encre de tes actes.',
    'Au cœur de l\u2019Empire, chaque rencontre peut devenir une alliance, chaque querelle une guerre, chaque décision une page d\u2019histoire. Sur Pélinal, votre personnage vit, évolue et laisse sa trace dans un monde partagé avec des dizaines d\u2019autres joueurs.'],
  ['Chapitre premier', 'I', 'Immersion totale', 'Chaque mot prononcé appartient au monde.',
    'Un roleplay sérieux et cohérent avec le lore des Elder Scrolls, encadré par une équipe d\u2019animation présente au quotidien. Ici, on ne joue pas un personnage : on l\u2019incarne, du premier pas à la dernière ligne de son histoire.'],
  ['Chapitre deuxième', 'II', 'Un monde vivant', 'L\u2019Empire ne dort jamais.',
    'Factions, guildes, commerce et intrigues politiques : l\u2019histoire du serveur s\u2019écrit au rythme des actions des joueurs. Une alliance scellée ce soir peut faire tomber un comte demain.'],
  ['Chapitre troisième', 'III', 'Une communauté soudée', 'Nul ne voyage seul sur les routes de Cyrodiil.',
    'Une communauté francophone bienveillante, des événements réguliers et un Discord actif pour se retrouver hors du jeu. Les récits les plus grands naissent toujours autour d\u2019un feu partagé.'],
];


// Intro animée de l'accueil (carte en WebGL, fournie par l'équipe)
const INTRO = `<main id="journey">
  <div class="stage">
    <canvas aria-hidden="true"></canvas>
    <header class="bar">
      <b>Pélinal</b>
      <button type="button" id="play"><svg aria-hidden="true" viewBox="0 0 12 12"><path d="M2 0l10 6L2 12z"/></svg><span>Lecture</span></button>
      <a href="#accueil">Passer l’intro</a>
    </header>
    <section class="verse open" style="opacity:1;visibility:visible">
      <h1>Pélinal</h1>
      <p>Serveur de jeu de rôle sur Oblivion</p>
      <small id="hint" role="status">Fais défiler pour prendre la mer</small>
      <svg class="drop" aria-hidden="true" viewBox="0 0 22 30"><path d="M11 0l11 15-11 15L0 15z"/></svg>
    </section>
    <section class="verse"><p><span>Largue l’amarre, oublie la rive :</span> <span>c’est au large qu’une histoire arrive.</span></p></section>
    <section class="verse"><p><span>Sous la vague une ombre s’enroule.</span> <span>Garde la barre, tiens dans la houle.</span></p></section>
    <section class="verse"><p><span>La pierre blanche garde encore</span> <span>le nom des rois, le poids de l’or.</span></p></section>
    <section class="verse"><p><span>Passe la porte et choisis ton rôle :</span> <span>garde, marchand ou gibier de geôle.</span></p></section>
    <section class="verse"><p><span>Là-haut, la neige étouffe les pas.</span> <span>Qui part tout seul n’en revient pas.</span></p></section>
    <section class="verse"><p><span>Un heaume ailé, un losange rouge :</span> <span>le nom se lève et le monde bouge.</span></p></section>
    <section class="verse"><p><span>La carte est faite, l’encre est sèche.</span> <span>La suite, c’est toi qui la cherches.</span></p>
      <div class="row"><a class="cta" data-invite href="${esc(config.discordUrl)}" target="_blank" rel="noopener">Rejoindre le Discord</a></div></section>
    <nav class="dots" aria-label="Étapes du voyage"></nav>
  </div>
</main>`;

// ---------------------------------------------------------------- Pages publiques
function home(articles) {
  const latest = articles.slice(0, 6);
  const body = `
<section class="hero" id="accueil">
  <div class="hero-stage">
    <div class="hero-frame" aria-hidden="true">
      <i class="fl fl-t"></i><i class="fl fl-b"></i><i class="fl fl-l"></i><i class="fl fl-r"></i>
      <img class="fc fc-tl" src="/img/da-corner.svg" alt=""><img class="fc fc-tr" src="/img/da-corner.svg" alt="">
      <img class="fc fc-bl" src="/img/da-corner.svg" alt=""><img class="fc fc-br" src="/img/da-corner.svg" alt="">
    </div>
    <div class="hero-grid">
      <div class="hero-content">
        <p class="eyebrow">Serveur roleplay · The Elder Scrolls IV</p>
        <h1>Pélinal</h1>
        ${divider}
        <p class="hero-sub">Les portes de Cyrodiil sont ouvertes. Forgez votre légende aux côtés d'une communauté de rôlistes passionnés.</p>
        <div class="hero-actions">
          <a class="btn btn-lg" href="/jouer"><span>Rejoindre l'aventure</span></a>
          <a class="btn btn-ghost btn-lg" href="/actualites"><span>Dernières actualités</span></a>
        </div>
      </div>
      ${emblem()}
    </div>
  </div>
</section>

<section class="tome" id="decouvrir">
  <div class="tome-head">
    <p class="eyebrow">Prologue</p>
    <h2 class="display">Cyrodiil vous attend</h2>
    ${divider}
    <p class="lead ink-write">${chapterData[0][4]}</p>
  </div>
  <div class="folios">
    ${chapterData
      .slice(1)
      .map(
        ([label, mark, title, motto, text], i) => `<article class="folio-sheet" style="--d:${i * 0.25}s">
      <p class="chap-label">${label}</p>
      <div class="chap-num"><span>${mark}</span></div>
      <h3>${title}</h3>
      <img class="chap-rule" src="/img/da-divider.svg" alt="">
      <p class="ink-write">${text}</p>
      <p class="chap-motto">«&nbsp;${motto}&nbsp;»</p>
    </article>`
      )
      .join('')}
  </div>
</section>

<section class="news-section reveal">
  <div class="section-head">
    <h2>Dernières actualités</h2>
    <a class="link-arrow" href="/actualites">Toutes les actualités</a>
  </div>
  ${
    latest.length
      ? `<div class="cards cards-2">${latest.map((a) => articleCard(a)).join('')}</div>${
          articles.length > 6 ? `<div class="more-news"><a class="btn btn-ghost" href="/actualites"><span>Voir toutes les actualités</span></a></div>` : ''
        }`
      : `<p class="empty">Aucune actualité pour le moment. Revenez bientôt, héros.</p>`
  }
</section>

<section class="launcher-band reveal">
  ${emblem(false, 'brown')}
  <div>
    <p class="eyebrow">Le launcher Pélinal</p>
    <h2>Un clic pour rejoindre Cyrodiil</h2>
    <p>Le launcher installe et met à jour automatiquement les mods du serveur. Plus besoin de configuration manuelle.</p>
    <a class="btn" href="/jouer#launcher"><span>Télécharger le launcher</span></a>
  </div>
</section>

<section class="call reveal">
  ${emblem()}
  <h2 class="display">Répondez à l'appel</h2>
  <p>Le Champion de Cyrodiil n'attend que vous.</p>
  <a class="discord-logo" href="${esc(config.discordUrl)}" target="_blank" rel="noopener" aria-label="Rejoindre le Discord" title="Rejoindre le Discord"><img src="/img/discord.svg?v=${V}" alt="Discord"></a>
</section>`;
  return layout({ body, page: 'home', bodyClass: 'is-home', intro: INTRO });
}

function newsList(articles) {
  const categories = [...new Set(articles.map((a) => a.category))];
  const body = `
<section class="page-hero">
  <p class="eyebrow">Chroniques de Cyrodiil</p>
  <h1>Actualités</h1>
  ${divider}
  <p>Annonces, mises à jour et récits du serveur.</p>
</section>
<section class="news-section news-page" data-per-page="9">
  ${
    categories.length > 1
      ? `<div class="filters"><button type="button" data-cat="" class="active">Tout</button>${categories
          .map((c) => `<button type="button" data-cat="${esc(c)}">${esc(c)}</button>`)
          .join('')}</div>`
      : ''
  }
  ${
    articles.length
      ? `<div class="cards">${articles
          .map((a) => articleCard(a).replace('<a class="card"', `<a class="card" data-cat="${esc(a.category)}"`))
          .join('')}</div>`
      : `<p class="empty">Aucune actualité publiée pour le moment.</p>`
  }
  <nav class="pagination" hidden></nav>
</section>`;
  return layout({ title: 'Actualités', body, page: 'news' });
}

function article(a, others) {
  const body = `
<article class="article">
  <header class="article-hero">
    <div class="article-hero-content">
      <a class="back" href="/actualites">← Retour aux actualités</a>
      <div class="card-meta"><span class="tag">${esc(a.category)}</span><time datetime="${esc(a.createdAt)}">${fmtDate(a.createdAt)}</time></div>
      <h1>${esc(a.title)}</h1>
      ${divider}
      ${a.excerpt ? `<p class="article-lead">${esc(a.excerpt)}</p>` : ''}
    </div>
    ${a.thumbnail ? `<figure class="article-cover"><img src="${esc(a.thumbnail)}" alt=""></figure>` : ''}
  </header>
  <div class="article-body prose">
    ${render(a.content)}
  </div>
  ${divider}
</article>
${
  others.length
    ? `<section class="news-section"><div class="section-head"><h2>À lire aussi</h2><a class="link-arrow" href="/actualites">Toutes les actualités</a></div>
<div class="cards">${others.map((o) => articleCard(o)).join('')}</div></section>`
    : ''
}`;
  return layout({
    title: a.title,
    description: excerptOf(a),
    ogImage: a.thumbnail,
    body,
    page: 'news',
  });
}

function play() {
  const body = `
<section class="page-hero">
  <p class="eyebrow">Commencer l'aventure</p>
  <h1>Jouer sur Pélinal</h1>
  ${divider}
  <p>Quatre étapes pour fouler les terres de Cyrodiil.</p>
</section>
<section class="quest">
  <div class="quest-line" aria-hidden="true"><span class="quest-progress"></span></div>
  ${[
    ['I', 'Préparatifs', 'Posséder le jeu', 'Procurez-vous <em>The Elder Scrolls IV: Oblivion</em> sur Steam ou GOG, puis installez-le. C\u2019est le seul prérequis pour fouler les terres de Cyrodiil.', ''],
    ['II', 'Allégeance', 'Rejoindre le Discord', 'Toute la vie du serveur passe par le Discord : règlement, candidatures, annonces et entraide entre aventuriers.',
      `<a class="quest-action" href="${esc(config.discordUrl)}" target="_blank" rel="noopener"><img src="/img/discord.svg?v=${V}" alt=""><span>Rejoindre le Discord</span></a>`],
    ['III', 'Destinée', 'Créer son personnage', 'Lisez le règlement, puis rédigez l\u2019histoire de votre personnage : origines, ambitions, secrets. L\u2019équipe la validera avant votre arrivée.', ''],
    ['IV', 'Le voyage', 'Installer le launcher', 'Le launcher Pélinal installe les mods requis et vous connecte au serveur en un clic. Il ne vous reste plus qu\u2019à écrire votre légende.',
      `<a class="quest-action" href="#launcher"><span class="quest-action-ico">⬇</span><span>Télécharger le launcher</span></a>`],
  ]
    .map(
      ([n, chap, title, text, action], i) => `<article class="quest-step ${i % 2 ? 'is-right' : 'is-left'}">
    <div class="quest-node" aria-hidden="true"><span>${n}</span></div>
    <div class="quest-card">
      <div class="quest-body">
        <p class="quest-chapter">Étape ${n} · ${chap}</p>
        <h3>${title}</h3>
        <p>${text}</p>
        ${action}
      </div>
    </div>
  </article>`
    )
    .join('')}
  <div class="quest-end" aria-hidden="true"><span class="diamond"></span></div>
</section>
<section class="launcher-band launcher-full reveal" id="launcher">
  ${emblem(false, 'brown')}
  <div>
    <p class="eyebrow">Launcher officiel · ${esc(config.launcherVersion)}</p>
    <h2>Le launcher Pélinal</h2>
    <p>Installation automatique des mods, mises à jour en un clic et connexion directe au serveur. Compatible Windows 10 et 11.</p>
    <a class="btn${config.launcherUrl === '#' ? ' is-disabled' : ''}" href="${esc(config.launcherUrl)}"><span>Télécharger pour Windows</span></a>
  </div>
</section>`;
  return layout({ title: 'Jouer', body, page: 'jouer' });
}

function notFound() {
  const body = `<section class="page-hero not-found">
  ${emblem()}
  <h1>Page introuvable</h1>
  <p>Ce chemin ne mène nulle part, voyageur. Peut-être un portail d'Oblivion s'est-il refermé ici…</p>
  <a class="btn" href="/"><span>Retour à l'accueil</span></a>
</section>`;
  return layout({ title: 'Page introuvable', body });
}

module.exports = {
  home,
  newsList,
  article,
  play,
  notFound,
};
