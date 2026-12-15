<p align="center">
  <img src="docs/banner.jpeg" alt="LPZ's Booth Banner" width="100%">
</p>

# LPZ's Booth

A free photo booth in your browser. Take 3, 4 or 6 photos with a countdown, add a filter and stickers, and download the strip. Online mode lets two people share one strip with a room code.

Live site: https://dlnzrlpz.github.io/LPZPhoto_Booth/ (needs GitHub Pages turned on)

## Run it locally

The camera only works on `https` or `localhost`.

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

```
index.html            page shell: styles, preloads, loader
pages/                welcome.html (intro screen), home.html (the booth)
components/           navbar.html, footer.html
assets/
  css/                base, chrome (navbar, footer, skeleton), booth (camera stage, room),
                      controls, strip, motion, responsive (keep last), welcome
  images/brand/       light and dark icon and favicon PNGs
  js/
    app.js            booth entry point, loads online mode on demand
    includes.js       loads the pages and components, then starts app.js
    welcome.js        intro screen animation
    core/             shared state and helpers, theme setup
    data/             filters.js, stickers.js, strip.js (all the catalog data)
    features/         camera, controls, photos (strip, download, GIF), cheer, online
    vendor/           small MIT libraries (QR code, GIF encoder), loaded when first used
docs/banner.jpeg      README banner
tests/smoke.cjs       browser smoke test, also run by .github/workflows/smoke.yml
```

Plain HTML, CSS and JavaScript. No build step. The CSS files are loaded in the order listed in `index.html`, so keep `responsive.css` last.

Run the smoke test with `npm i playwright`, `npx playwright install chromium`, then `node tests/smoke.cjs`.

## Status

- Done: camera switching, countdown, 3/4/6 photos, vertical, grid and horizontal strips, 100 filters and 277 stickers in categories with search and Surprise me, grain/vignette/date-stamp effects, film and rounded frames, drag and resize stickers, per-photo retakes, PNG and GIF download, phone layout, dark mode, online mode (PeerJS, TURN relay, cheer emoji, QR code for the room link)
- To do: test online mode on school Wi-Fi and phone data
