// Rendu Markdown sûr : le HTML brut est échappé et seuls les liens sûrs sont gardés.
const { Marked } = require('marked');

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const safeUrl = (u) => (/^(https?:\/\/|mailto:|\/|#)/i.test(String(u || '').trim()) ? u : '#');

const marked = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    html(token) {
      return esc(token.text);
    },
    link(token) {
      const text = this.parser.parseInline(token.tokens);
      const href = safeUrl(token.href);
      const ext = /^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${esc(href)}"${ext}>${text}</a>`;
    },
    image(token) {
      return `<figure><img src="${esc(safeUrl(token.href))}" alt="${esc(token.text)}" loading="lazy">${
        token.text ? `<figcaption>${esc(token.text)}</figcaption>` : ''
      }</figure>`;
    },
  },
});

module.exports = {
  esc,
  render: (md) => marked.parse(String(md || '')),
};
