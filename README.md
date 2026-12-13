<p align="center">
  <img src="assets/images/banner.jpeg" alt="LPZ's Booth Banner" width="100%">
</p>

# LPZ's Booth

A free photo booth in your browser. Take four photos with a countdown, add a filter and stickers, and download the strip. Online mode lets two people share one strip with a room code.

Live site: https://dlnzrlpz.github.io/LPZPhoto_Booth/ (needs GitHub Pages turned on)

## Run it locally

The camera only works on `https` or `localhost`.

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

- `index.html`: document shell and shared styles/scripts
- `pages/`: page markup loaded into the shell, including `welcome.html` and the booth in `home.html`
- `components/`: reusable navbar and footer fragments
- `assets/images/`: site images and light/dark brand and favicon PNGs
- `assets/css/`: shared site styles and welcome-screen styles
- `assets/js/app.js`: app entry point; initializes the feature modules
- `assets/js/core/`: shared state, DOM helpers, and device-following theme setup
- `assets/js/data/`: filter, sticker, and strip-color catalogs
- `assets/js/features/`: controls, camera, photo-strip, and online-room behavior
- `assets/js/includes.js`: loads the page and component fragments
- `assets/js/welcome.js`: welcome-screen animation

Plain HTML, CSS and JavaScript. No build step.

## Status

- Done: camera switching, countdown, filters, stickers (drag and resize), per-photo retakes, vertical and 2×2 strip layouts, download, phone layout, dark mode, online mode with PeerJS and a TURN relay
- To do: test online mode on school Wi-Fi and phone data

## Known problem

Online mode connects the two browsers directly. Some school Wi-Fi and phone data block that, so it falls back to a free TURN relay (ExpressTURN, configured in `assets/js/features/online.js`). The relay login is public in the page source. If someone abuses it, make a new password in the ExpressTURN dashboard and update the file.
