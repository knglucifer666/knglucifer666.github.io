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
| `contact.html`    | Contact, horaires, itinéraire, formulaire WhatsApp                  |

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
npm run preview   # servir le build localement
npm run format    # Prettier sur src/, vite.config.js, README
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
```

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
