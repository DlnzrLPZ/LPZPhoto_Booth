<p align="center">
  <img src="assets/picture/banner.jpeg" alt="LPZ's Booth Banner" width="100%">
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

- `index.html`: shared document shell
- `pages/home.html`: home page content
- `components/navbar/navbar.html`: site navbar
- `components/footer/footer.html`: site footer
- `assets/css/style.css`: layout and theme
- `assets/js/includes.js`: loads the page content, navbar, and footer
- `assets/js/app.js`: camera, filters, stickers, strip, download

Plain HTML, CSS and JavaScript. No build step.

## Status

- Done: camera switching, countdown, filters, stickers (drag and resize), per-photo retakes, vertical and 2×2 strip layouts, download, phone layout, dark mode, online mode with PeerJS and a TURN relay
- To do: test online mode on school Wi-Fi and phone data

## Known problem

Online mode connects the two browsers directly. Some school Wi-Fi and phone data block that, so it falls back to a free TURN relay (ExpressTURN, set at the top of the online section in `assets/js/app.js`). The relay login is public in the page source. If someone abuses it, make a new password in the ExpressTURN dashboard and update the file.
