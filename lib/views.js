// Gabarits HTML du site (rendu côté serveur, sans moteur de template).
const { esc, render } = require('./markdown');
const config = require('../config.json');

// Version des fichiers CSS/JS : change à chaque démarrage pour forcer le navigateur à recharger
const V = Date.now().toString(36);

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });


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
// DA « Taste » : mise en page tirée avec Taste Skill (broadside), polices Anybody + Public Sans.
const discordExt = `target="_blank" rel="noopener"`;

function menu(page) {
  const cur = (k) => (page === k ? ' aria-current="page"' : '');
  return `<nav class="menu" data-ts-menu aria-label="Menu principal">
    <a href="/" rel="home"${cur('home')}>Pélinal</a>
    <a href="/jouer"${cur('jouer')}>Jouer</a>
    <a href="/actualites"${cur('news')}>Actualités</a>
    <a href="${esc(config.discordUrl)}" ${discordExt} data-ts-keep>Discord</a>
  </nav>`;
}

function layout({ title, description, body, page = '', ogImage, home = false, extraHead = '', extraFoot = '' }) {
  const fullTitle = title ? `${title} · ${config.siteName}` : `${config.siteName} · ${config.tagline}`;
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
<meta name="theme-color" content="#f1ebe0">
<link rel="icon" href="/img/favicon.png">
<link rel="stylesheet" href="/taste/font.css?v=${V}">
<link rel="stylesheet" href="/taste/menu.css?v=${V}">${extraHead}
<link rel="stylesheet" href="/css/style.css?v=${V}">
</head>
<body class="${home ? 'is-home' : 'is-page'}">
${home ? '' : `<header class="bar">${menu(page)}</header>`}
<main>
${body}
</main>
<footer class="foot">
  <nav aria-label="Liens du pied de page">
    <a href="/jouer">Jouer</a>
    <a href="/actualites">Actualités</a>
    <a href="${esc(config.discordUrl)}" ${discordExt}>Discord</a>
  </nav>
  <p>Pélinal RP est un projet communautaire non officiel, sans lien avec Bethesda Softworks ni ZeniMax Media. The Elder Scrolls et Oblivion sont des marques déposées de ZeniMax Media Inc.</p>
  <p>© ${new Date().getFullYear()} Pélinal RP</p>
</footer>
<script src="/taste/menu.js?v=${V}" defer></script>${extraFoot}
<script src="/js/main.js?v=${V}" defer></script>
</body>
</html>`;
}

const button = (href, label, { ext = false, disabled = false, quiet = false } = {}) =>
  `<a class="ts-button${quiet ? ' is-quiet' : ''}" href="${esc(href)}"${ext ? ' ' + discordExt : ''}${
    disabled ? ' aria-disabled="true"' : ''
  }>${label}</a>`;

const launcherReady = () => config.launcherUrl && config.launcherUrl !== '#';

function newsRecords(articles, n) {
  const list = n ? articles.slice(0, n) : articles;
  if (!list.length) return `<p class="empty">Aucune actualité publiée pour le moment.</p>`;
  return `<ol class="log">${list
    .map(
      (a) => `<li data-cat="${esc(a.category)}">
      <time datetime="${esc(a.createdAt)}">${fmtDate(a.createdAt)}</time>
      <span class="cat">${esc(a.category)}</span>
      <a href="/actualites/${esc(a.slug)}">${esc(a.title)}</a>
      <p>${esc(excerptOf(a, 140))}</p>
    </li>`
    )
    .join('')}</ol>`;
}

// ---------------------------------------------------------------- Pages
function home(articles) {
  const body = `
<section class="ts-broadside">
  ${menu('home')}
  <h1 class="title">Pélinal</h1>
  <p class="context">Le serveur roleplay francophone d’Oblivion. Tu crées un habitant de Cyrodiil et tu vis sa vie avec les autres joueurs.</p>
  <div class="action">${button(config.discordUrl, 'Rejoindre le Discord', { ext: true })}</div>
  <div class="work"><img src="/img/taste/emblem.webp" alt="Le blason de Pélinal" width="736" height="992"></div>
</section>

<div class="ts-flow">
  <section class="piece-2" aria-label="L’arrivée">
    <p class="context">Tout commence par une arrivée à Cyrodiil. Tu choisis qui tu es, d’où tu viens et ce que tu cherches.</p>
    <div class="work"><img src="/img/taste/ship.webp" alt="Un navire aux voiles frappées du losange rouge" width="1056" height="1008" loading="lazy"></div>
  </section>

  <section class="piece-3">
    <div class="work"><img src="/img/taste/city-front.webp" alt="Les remparts d’une ville de Cyrodiil" width="1536" height="488" loading="lazy"></div>
    <h2 class="heading">Puis tu t’installes en ville, au milieu des autres joueurs</h2>
  </section>

  <section class="piece-4" aria-label="La carte">
    <div class="work" data-taste-shift="reveal" aria-hidden="true">
      <div class="ts-scene">
        <div class="ts-base"><img src="/img/taste/map-flat.webp" alt=""></div>
        <div class="ts-top"><img src="/img/taste/map-flat.webp" alt=""></div>
      </div>
    </div>
    <p class="context">La carte entière de Cyrodiil sert de terrain de jeu, des côtes du sud aux montagnes du nord.</p>
  </section>

  <section class="piece-5">
    <h2 class="heading">Ce qui change par rapport au jeu en solo</h2>
    <div class="work">
      <h3>En solo</h3>
      <ul><li>Les habitants attendent ton passage.</li><li>L’histoire est écrite d’avance.</li><li>Tu joues seul.</li></ul>
    </div>
    <div class="other">
      <h3>Sur Pélinal</h3>
      <ul><li>Les autres habitants sont des joueurs.</li><li>L’histoire s’écrit entre joueurs.</li><li>Tu joues avec une communauté.</li></ul>
    </div>
  </section>

  <section class="piece-6" aria-labelledby="journal">
    <div class="records">
      <h2 class="heading" id="journal">Le journal du serveur</h2>
      ${newsRecords(articles, 4)}
      <a class="more" href="/actualites">Toutes les actualités</a>
    </div>
  </section>

  <section class="piece-7">
    <h2 class="heading">Tout se prépare sur le Discord</h2>
    <div class="work"><img src="/img/taste/castle.webp" alt="Un château sur son rocher" width="976" height="988" loading="lazy"></div>
    <p class="context">Annonces, règlement, questions et création de ton personnage : c’est là que tout se passe avant d’entrer en jeu.</p>
  </section>

  <section class="piece-8" aria-labelledby="rejoindre">
    <div class="work"><img src="/img/taste/emblem.webp" alt="Le blason de Pélinal" width="736" height="992" loading="lazy"></div>
    <h2 class="context" id="rejoindre">Ton personnage t’attend.</h2>
    <div class="action">
      ${button(config.discordUrl, 'Rejoindre le Discord', { ext: true })}
      ${button('/jouer', 'Comment jouer', { quiet: true })}
    </div>
  </section>
</div>`;
  return layout({
    body,
    page: 'home',
    home: true,
    extraHead: `\n<link rel="stylesheet" href="/taste/opening.css?v=${V}">\n<link rel="stylesheet" href="/taste/body.css?v=${V}">\n<link rel="stylesheet" href="/taste/transition.css?v=${V}">`,
    extraFoot: `\n<script src="/taste/transition.js?v=${V}" defer></script>`,
  });
}

function newsList(articles) {
  const categories = [...new Set(articles.map((a) => a.category))];
  const body = `
<section class="page">
  <h1 class="page-title">Actualités</h1>
  <p class="lead">Annonces et mises à jour du serveur.</p>
  ${
    categories.length > 1
      ? `<div class="filters" role="group" aria-label="Filtrer par catégorie"><button type="button" data-cat="" aria-pressed="true">Tout</button>${categories
          .map((c) => `<button type="button" data-cat="${esc(c)}" aria-pressed="false">${esc(c)}</button>`)
          .join('')}</div>`
      : ''
  }
  ${newsRecords(articles)}
</section>`;
  return layout({ title: 'Actualités', body, page: 'news' });
}

function article(a, others) {
  const body = `
<article class="page article">
  <a class="back" href="/actualites">Retour aux actualités</a>
  <p class="meta"><span class="cat">${esc(a.category)}</span> · <time datetime="${esc(a.createdAt)}">${fmtDate(a.createdAt)}</time></p>
  <h1 class="page-title">${esc(a.title)}</h1>
  ${a.excerpt ? `<p class="lead">${esc(a.excerpt)}</p>` : ''}
  ${a.thumbnail ? `<figure class="cover"><img src="${esc(a.thumbnail)}" alt=""></figure>` : ''}
  <div class="prose">
    ${render(a.content)}
  </div>
</article>
${others.length ? `<section class="page more-news"><h2>À lire aussi</h2>${newsRecords(others)}</section>` : ''}`;
  return layout({ title: a.title, description: excerptOf(a), ogImage: a.thumbnail, body, page: 'news' });
}

function play() {
  const steps = [
    ['Posséder le jeu', 'Procure-toi <em>The Elder Scrolls IV: Oblivion</em> sur Steam ou GOG, puis installe-le.', ''],
    ['Rejoindre le Discord', 'Le règlement, les annonces et l’entraide se trouvent sur le Discord.', button(config.discordUrl, 'Rejoindre le Discord', { ext: true })],
    ['Créer ton personnage', 'Lis le règlement, puis écris l’histoire de ton personnage : ses origines, ce qu’il veut, ce qu’il cache. L’équipe la valide avant ton arrivée.', ''],
    ['Installer le launcher', `Le launcher installe les mods nécessaires et te connecte au serveur. ${launcherReady() ? '' : `Il arrive bientôt.`}`,
      button(config.launcherUrl, 'Télécharger le launcher', { disabled: !launcherReady(), quiet: true })],
  ];
  const body = `
<section class="page">
  <h1 class="page-title">Jouer sur Pélinal</h1>
  <p class="lead">Quatre étapes pour entrer à Cyrodiil.</p>
  <ol class="steps">
    ${steps
      .map(([t, p, a], i) => `<li id="${i === 3 ? 'launcher' : 'etape-' + (i + 1)}"><span class="n">${i + 1}</span><div><h2>${t}</h2><p>${p}</p>${a}</div></li>`)
      .join('')}
  </ol>
</section>`;
  return layout({ title: 'Jouer', body, page: 'jouer' });
}

function notFound() {
  const body = `<section class="page lost">
  <h1 class="page-title">Page introuvable</h1>
  <p class="lead">Ce chemin ne mène nulle part.</p>
  ${button('/', 'Retour à l’accueil')}
</section>`;
  return layout({ title: 'Page introuvable', body });
}

module.exports = { home, newsList, article, play, notFound };
