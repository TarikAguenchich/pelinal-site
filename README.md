# Site Pélinal RP

Site officiel du serveur roleplay Oblivion **Pélinal RP**.

- **Site** : pages générées à partir des articles, hébergées gratuitement sur **Netlify**.
- **Articles** : stockés dans ce dépôt (`content/articles/`, images dans `static/uploads/`).
- **Admin** : `/admin` (Decap CMS), connexion avec GitHub.
- **Publication** : à chaque modification (code ou article), **GitHub Actions** reconstruit le site et l'envoie sur Netlify (1 à 2 minutes).

## Écrire un article

1. Allez sur `https://VOTRE-SITE.netlify.app/admin` et cliquez sur **Se connecter avec GitHub**.
2. **Articles → Nouvel article** : titre, catégorie, miniature, résumé, texte.
3. **Publier**. L'article apparaît sur le site environ 1 à 2 minutes plus tard.

Pour modifier ou supprimer un article, ouvrez-le depuis la liste dans `/admin`.

## Mise en ligne (à faire une seule fois)

### 1. Créer le site sur Netlify
1. Créez un compte gratuit sur [netlify.com](https://www.netlify.com).
2. **Add new site → Deploy manually**, puis glissez n'importe quel dossier (il sera remplacé par la vraie version).
3. Dans **Site configuration → General**, copiez le **Site ID** (vous pouvez aussi renommer le site, par ex. `pelinal-rp`).
4. Dans votre profil Netlify, **User settings → Applications → Personal access tokens → New access token**, puis copiez le jeton.

### 2. Donner ces deux valeurs à GitHub
Dans le dépôt GitHub, **Settings → Secrets and variables → Actions → New repository secret** :
- `NETLIFY_SITE_ID` = le Site ID
- `NETLIFY_AUTH_TOKEN` = le jeton

Puis **Actions → Publier le site → Run workflow**. Le site est en ligne.

### 3. Activer la connexion à l'admin
1. Sur GitHub : **Settings (de votre profil) → Developer settings → OAuth Apps → New OAuth App**
   - Homepage URL : `https://VOTRE-SITE.netlify.app`
   - Authorization callback URL : `https://api.netlify.com/auth/done`
   - Créez l'app, puis générez un **Client secret**.
2. Sur Netlify : **Site configuration → Access & security → OAuth → Install provider → GitHub**, puis collez le Client ID et le Client secret.

Seules les personnes qui ont accès en écriture au dépôt GitHub peuvent publier. Pour ajouter un rédacteur, invitez-le comme collaborateur du dépôt.

## Travailler en local

```bash
npm install
npm run dev        # site sur http://localhost:3000
npm run cms        # (dans un 2e terminal) admin local sur http://localhost:3000/admin/, sans GitHub
```

Sous Windows PowerShell, utilisez `npm.cmd` à la place de `npm`.

## Personnaliser

`config.json` : lien Discord, lien et version du launcher, image de fond de l'accueil (`heroImage`).

## Structure

```
content/articles/    articles (Markdown)
static/              CSS, JS, logos, polices, images envoyées, admin
lib/views.js         gabarits HTML
scripts/build.js     génération du site dans dist/
.github/workflows/   publication automatique sur Netlify
```

La police « Pieces of Eight » (titre Pélinal) est gratuite pour un usage non commercial.
