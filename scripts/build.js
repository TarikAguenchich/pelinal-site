// Génère le site complet dans dist/ à partir des articles (content/articles/*.md)
// et des fichiers statiques (static/). Lancé par GitHub Actions à chaque modification.
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist');
const CONTENT = path.join(ROOT, 'content', 'articles');
const views = require('../lib/views');

function slugify(str) {
  return (
    String(str)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'article'
  );
}

function loadArticles() {
  if (!fs.existsSync(CONTENT)) return [];
  const used = new Set();
  return fs
    .readdirSync(CONTENT)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(CONTENT, file), 'utf8'));
      let slug = slugify(data.slug || file.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''));
      while (used.has(slug)) slug += '-2';
      used.add(slug);
      const date = data.date ? new Date(data.date) : fs.statSync(path.join(CONTENT, file)).mtime;
      return {
        slug,
        title: String(data.title || 'Sans titre'),
        category: String(data.category || 'Annonce'),
        excerpt: String(data.excerpt || ''),
        thumbnail: data.thumbnail || null,
        published: data.published !== false,
        createdAt: date.toISOString(),
        content,
      };
    })
    .filter((a) => a.published)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function write(rel, html) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

// --- build
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'static'), OUT, { recursive: true });

// Le dépôt GitHub de l'admin est fixé automatiquement par GitHub Actions
const cmsConfig = path.join(OUT, 'admin', 'config.yml');
if (fs.existsSync(cmsConfig) && process.env.GITHUB_REPOSITORY) {
  fs.writeFileSync(
    cmsConfig,
    fs.readFileSync(cmsConfig, 'utf8').replace(/repo: .*/, `repo: ${process.env.GITHUB_REPOSITORY}`)
  );
}

const articles = loadArticles();
write('index.html', views.home(articles));
write('jouer/index.html', views.play());
write('actualites/index.html', views.newsList(articles));
for (const a of articles) {
  const others = articles.filter((o) => o.slug !== a.slug).slice(0, 3);
  write(`actualites/${a.slug}/index.html`, views.article(a, others));
}
write('404.html', views.notFound());

console.log(`✔ Site généré dans dist/ (${articles.length} article${articles.length > 1 ? 's' : ''})`);
