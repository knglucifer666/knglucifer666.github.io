# Le carré — site restaurant (Vite multi-page)

Site vitrine du restaurant **Le carré**, Corniche des Almadies, Dakar (Sénégal).
Thème clair **blanc / or / orange** par défaut, thème sombre d'origine au choix (bouton ☾ dans l'en-tête).

## Pages

| Fichier           | Page                                                                |
| ----------------- | ------------------------------------------------------------------- |
| `index.html`      | Accueil (hero, histoire, carte d'exploration)                       |
| `carte.html`      | La carte (55 plats, 9 catégories) + brunch                          |
| `evenements.html` | Événements, planning hebdomadaire, privatisation, événements passés |
| `galerie.html`    | Galerie 21 photos filtrables + 3 vidéos                             |
| `avis.html`       | Avis clients + notes                                                |
| `contact.html`    | Contact, horaires, carte, FAQ, formulaire de réservation            |
| `en/*.html`       | Les mêmes 6 pages en anglais (+ `en/404.html`)                      |
| `404.html`        | Page introuvable personnalisée (servie par GitHub Pages)            |

## Stack

- **Vite 8** (build multi-page via `vite.config.js`)
- HTML / CSS / JavaScript vanille — pas de framework
- **Three.js** (champ de braises du hero) chargé à la demande
- Fonts auto-hébergées (Playfair Display + Outfit, woff2)
- Déployé sur **GitHub Pages** → https://knglucifer666.github.io/ (dépôt `knglucifer666.github.io`, branche `gh-pages`)

## Commandes

```bash
npm run dev       # serveur de dev (http://localhost:5173)
npm run build     # build dans dist/
npm run build:en  # régénère en/*.html depuis les pages FR (dictionnaire)
npm run preview   # servir le build localement
npm run format    # Prettier sur src/, vite.config.js, README
npm run lint      # ESLint (config plate eslint.config.js)
npm run test:e2e  # build + Playwright (25 tests FR/EN)
npm run deploy    # alias de deploy:pages (build + push GitHub Pages)
npm run deploy:pages    # build + push dist/ vers la branche gh-pages
npm run deploy:netlify  # (legacy) Netlify — bloqué par les crédits du compte
```

## Déploiement — GitHub Pages

- URL : **https://knglucifer666.github.io/**
- Dépôt : `knglucifer666/knglucifer666.github.io`, branche `gh-pages` (contient `dist/`), `.nojekyll` inclus.
- `npm run deploy:pages` : build Vite puis `scripts/deploy-pages.mjs` copie `dist/` dans le checkout voisin
  `../lecarre-ghpages`, commit et pousse sur `gh-pages`. GitHub Pages republie en ~1 min.
- Les URLs `canonical` / OG / JSON-LD / sitemap pointent vers `https://knglucifer666.github.io/`.
- L'ancien preview Netlify (`lecarre-2026-preview.netlify.app`) reste en ligne mais ne peut plus être redéployé
  : crédits du compte épuisés (403 « Account credit usage exceeded »).

## Structure

```
index.html … contact.html   # 6 pages multi-page Vite
src/main.js                 # nav, thème, menu onglets, galerie, avis, réservation…
src/style.css               # tokens de thème (clair + [data-theme=dark]) + composants
src/menu.json               # 55 plats, 9 catégories
src/embers.js               # Three.js braises (hero)
public/img/                 # 33 photos webp
public/fonts/               # 3 woff2
public/robots.txt, sitemap.xml, og-image.jpg
vite.config.js              # entrées multi-pages
netlify.toml                # cache headers (/assets, /fonts, /img)
scripts/deploy-pages.mjs    # publication sur GitHub Pages (copie dist + git push)
scripts/build-en.mjs        # génère en/*.html depuis le FR
scripts/en-dictionary.json  # traductions FR → EN (textes, attributs, WhatsApp…)
src/i18n-en.json            # chaînes UI anglaises utilisées par main.js
en/                         # pages anglaises générées (ne pas éditer à la main)
eslint.config.js            # config ESLint (flat)
playwright.config.js        # config Playwright (preview 127.0.0.1:4173)
tests/site.spec.js          # 25 tests E2E : pages, thème, carte, galerie, EN, réservation
```

## Réservation — sendm8 (sans compte)

Le formulaire de `contact.html` envoie la demande par e-mail via **sendm8** (gratuit, open source) :
`action="https://sendm8.com/f/1vdyze0btn"` (ID de formulaire — l'adresse e-mail n'apparaît pas dans le HTML).
Le propriétaire a confirmé le formulaire ; chaque demande arrive sur `mamadoufall12030@gmail.com`.
En JS (`main.js`), l'envoi passe par `fetch` avec `Accept: application/json` et un message de statut
(`#reserveStatus`) s'affiche. Le bouton WhatsApp (`#reserveSend`, lien `wa.me` prérempli) reste disponible.
Champs : date, heure, couverts, nom, e-mail (obligatoire) + honeypot `_gotcha` et `_subject`.

## Langues (FR / EN)

- Pages françaises à la racine, pages anglaises dans `en/` ; sélecteur `EN`/`FR` dans l'en-tête
  (`.lang-switch`) et balises `hreflang` + `sitemap.xml` bilingue.
- `npm run build:en` lit `scripts/en-dictionary.json`, traduit les textes/attributs/liens WhatsApp
  et écrit `en/*.html`. **Après toute modification du HTML FR : relancer `npm run build:en`.**
- `main.js` est bilingue : catégories + descriptions de la carte (`desc_en` de `menu.json`),
  alts de la galerie, libellés du thème, message de réservation (`src/i18n-en.json`).

## SEO & contenu

- JSON-LD `Restaurant` sur chaque page + `FAQPage` sur `contact.html` (6 questions/réponses visibles en `<details>`).
- Carte Google Maps intégrée (iframe lazy) dans la section « Nous trouver » de `contact.html`.
- `404.html` : page personnalisée avec lien accueil/carte, `noindex`.
- `sitemap.xml` : 12 URLs (6 FR + 6 EN) avec alternates `hreflang`.

## Qualité

- `npm run lint` : ESLint 10 (flat config) — 0 erreur.
- `npm run test:e2e` : 25 tests Playwright (build + preview sur 127.0.0.1:4173) — pages FR/EN,
  thème clair/sombre persistant, navigation, onglets carte, galerie + lightbox, vidéos, réservation
  WhatsApp + e-mail (sendm8 intercepté), 404, mobile 390 px.
- CI : workflow GitHub Actions prêt dans `../deepseek-harness/default-workspace/lecarre-audit/deploy-pages.workflow.draft.yml`
  (build + publication `gh-pages`). Le pousser demande le scope `workflow` au token gh :
  `gh auth refresh --scopes workflow`, puis copier le fichier dans `.github/workflows/`.

## VS Code

Le dossier `.vscode/` configure :

- **extensions.json** — recommandations (Prettier, ESLint, Biome, Error Lens, HTML CSS support, Playwright, Live Server, correcteur français, pack FR…)
- **settings.json** — format à la sauvegarde (Prettier), thème d'icônes, recherche qui exclut node_modules/dist
- **tasks.json** — Ctrl+Maj+B → `build: Vite` ; tâches dev / preview / format / `deploy: GitHub Pages` / Lighthouse
- **launch.json** — débogage Chrome sur localhost:5173 (lancer `npm run dev` avant)

Extensions installées : `code --list-extensions`.

Note terminal : `terminal.integrated.env.windows.PATH` ajoute `nodejs`, `Git\cmd` et `.local\bin` au PATH ;
les tâches appellent `npm.cmd` (la politique PowerShell est `RemoteSigned` pour `CurrentUser`).

## Thème

Variables CSS dans `:root` (clair) et `:root[data-theme="dark"]` (palette d'origine).
Le choix est mémorisé dans `localStorage` (`lecarre-theme`) ; un script inline dans le `<head>` l'applique avant le premier paint.

## Notes

- `src-menu.json` est un ancien doublon de `src/menu.json` (non utilisé).
- Le SCSS/CSS utilise `color-mix`/`rgb(var(--x) / a)` — navigateurs modernes.
- Les données (avis, événements, photos) proviennent du scraping documenté dans
  `../deepseek-harness/default-workspace/lecarre-scrape/RANKING.md` du workspace DSH.
