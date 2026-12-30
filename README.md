# Caribbean Onchain

A directory of Caribbean-connected founders and contributors building financial infrastructure, from stablecoins and payments to onchain markets.

Live site: https://mikailr.github.io/caribbean-onchain/

This is a static site using the Lumen design. It is plain HTML, CSS and JavaScript with no build step, backend or dependencies.

## Files

- `index.html`: page structure and static content
- `styles.css`: design and layout
- `data.js`: company, founder, contributor, university and funding data
- `app.js`: search, filters, profiles and interactions
- `assets/fonts/`: self-hosted Host Grotesk font
- `assets/logos/`: company and contributor organization logos

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Updating content

Add or edit entries in `data.js`, and add any new logos to `assets/logos/`.

## Contributing and deployment

Push your changes to a separate branch and open a pull request into `main`. Only the repository owner can merge into `main`.

Every commit to `main` automatically deploys the site to GitHub Pages through `.github/workflows/deploy-pages.yml`. The workflow can also be run manually from the Actions tab on `main`. Only `main` is allowed to deploy.
