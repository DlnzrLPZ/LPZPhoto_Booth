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

- `index.html`: page structure
- `assets/css/style.css`: layout and theme
- `assets/js/app.js`: camera, filters, stickers, strip, download

Plain HTML, CSS and JavaScript. No build step.

## Status

- Done: camera, countdown, filters, stickers, strip, download, phone layout
- In review: online mode with PeerJS
- To do: dark mode, drag and resize stickers, test on school Wi-Fi and phone data

## Known problem

Online mode connects the two browsers directly. Some school Wi-Fi and phone data block that. A fix needs a TURN server, and free ones are limited.
