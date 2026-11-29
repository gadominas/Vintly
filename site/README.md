# Vintly product site

The one-page site at **https://gadominas.github.io/Vintly/**, built from app-blueprints' [product site template](https://github.com/gadominas/app-blueprints/blob/main/repo-site/PRODUCT-SITE.md) and deployed by `.github/workflows/site.yml` on every push to `main` that touches it.

| Path | What it is |
| --- | --- |
| `index.html` | The whole page: HTML, CSS and JavaScript in one file, no build step |
| `assets/screens/`, `assets/cards/`, `assets/qr-install.svg`, `assets/media/poster.jpg` | Written by `repo-site/tools/site-assets.js` from `docs/site/site.json` |
| `assets/fonts/` | The two typefaces, self-hosted, with their licences |

The deploy copies three files in from `docs/` so they aren't stored twice: `docs/media/intro.mp4`, `docs/icon-1024.png`, and `docs/banner.png` as `assets/og.png`.

```sh
node ../app-blueprints/repo-site/tools/site-assets.js .        # after new screenshots or a new video
node ../app-blueprints/repo-site/tools/check-site.js . --render  # then look at docs/site/raw/site-*.png
```

## Fonts

Unbounded (display) and Figtree (body), served from `assets/fonts/` with their licences (never from Google).

Two families, chosen for this app, served from `assets/fonts/` (never from Google). Fontsource publishes most open-licence families on npm:

```sh
npm pack @fontsource-variable/unbounded @fontsource/figtree
tar xzf fontsource-variable-unbounded-*.tgz && cp package/files/unbounded-latin-wght-normal.woff2 site/assets/fonts/unbounded.woff2 && cp package/LICENSE site/assets/fonts/OFL-unbounded.txt
tar xzf fontsource-figtree-*.tgz && for w in 400 500 600 700; do cp package/files/figtree-latin-$w-normal.woff2 site/assets/fonts/figtree-$w.woff2; done
```

Keep each family's licence next to its files. Latin subsets are enough for English; add `latin-ext` files and a second `@font-face` with a `unicode-range` for a page in another language.
