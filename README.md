# Caribbean Onchain

A directory of Caribbean-connected founders and contributors building financial infrastructure, from stablecoins and payments to onchain markets.

This is the static site originally built as a ChatGPT Site and published at https://caribbean-onchain-founders.varoun.chatgpt.site. It is plain HTML, CSS and JavaScript with no build step, backend or dependencies.

## Files

- `index.html`: page structure and static content
- `styles-v5.css`: design and layout
- `app-v5.js`: founder and contributor data, search, filters and interactions
- `hero.png`: homepage image
- `logos/v3/`: company logos (ViFi, Guap, Wam, Naytive, Folio, SpotPay)
- `logos/contributors/`: contributor organization logos (OpenSea, Uniswap, Blockworks, Espresso)

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Updating content

Founder and contributor entries live in the data at the top of `app-v5.js`. Add or edit an entry there, and drop any new logo into the matching `logos/` folder.
