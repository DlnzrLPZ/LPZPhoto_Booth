<p align="center">
  <img src="docs/banner.jpeg" alt="LPZ's Booth Banner" width="100%">
</p>

# LPZ's Booth

A free photo booth that runs in your browser. Open the page, pick a filter, take a few photos with a countdown, and download them as a photo strip. You can also share a room code with a friend and take photos together online.

Live site: https://dlnzrlpz.github.io/LPZPhoto_Booth/ (needs GitHub Pages turned on)

It is hosted on GitHub Pages, so it costs nothing and stays online all the time.

## What it does

- Shows your live camera, with camera switching on phones
- Counts down 3-2-1 before each photo
- Takes 3, 4 or 6 photos per strip, in vertical, grid or horizontal layouts
- Has 100 filters and 277 stickers, with categories, search and a Surprise me button
- Adds grain, vignette and date-stamp effects, plus film and rounded frames
- Lets you drag and resize stickers, and retake any single photo
- Downloads the strip as a PNG or a GIF
- Works on a phone, with a dark mode
- Online mode: one person creates a room, another joins with the code or a QR code, and both people's photos end up on the same strip. Cheer emoji show up during the countdown.

## Run it locally

The camera only works on `https` or `localhost`.

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Built with

Plain HTML, CSS and JavaScript, with no build step and no backend. The camera uses the browser's `getUserMedia`, and filters, stickers and the strip are drawn on a `<canvas>`. Online mode uses PeerJS (WebRTC), with a TURN relay for networks that block direct connections.

## More details

The roadmap, tech decisions, file layout, status and testing notes are in [detail.md](detail.md).
