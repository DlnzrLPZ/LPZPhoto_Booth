# LPZ's Booth: Project Details

## Goal
A free website that works like a real-life photo booth. You pick filters and stickers, take photos, and make a photo strip. There is also an online mode: one person creates a code, another person enters it, and the two connect.

## Rules
- Everything must be free (no paid hosting, no paid services).
- The site must be online 24/7.
- Keep it simple and easy to build.

## Built with
- Hosting: GitHub Pages (free, static site, always on)
- Camera: browser `getUserMedia`
- Filters and stickers: HTML `<canvas>`, which also draws the strip
- Online connection: PeerJS (WebRTC). The peer ID is the code. A TURN relay covers networks that block direct connections.
- Language: plain HTML, CSS, JavaScript, with no build step and no backend

## Roadmap

### Phase 1: Basic booth
1. Camera opens and shows live video
2. Photo button and a 3-2-1 countdown
3. Filters (black and white, sepia, etc.)
4. Stickers (click to add on the photo)

### Phase 2: Real booth feel
5. Photo strip (3-4 photos in one image)
6. Frames, borders, and text on the strip (e.g. "Shark's Booth 2026")
7. Download button
8. Works well on phone (do this early, since most friends use a phone)

### Phase 3: Go online
9. Upload to GitHub Pages
10. Share the link with friends

### Phase 4: Connect two people
11. Code system with PeerJS (Person A gets a code, Person B enters it)
12. Both people's photos on one strip
13. Cheer emoji during the countdown

### Phase 5: Polish
14. Nice design and dark mode
15. Drag and resize stickers
16. Test on home wifi, school wifi, and phone data

## Milestones
- Phases 1-3 make a full working booth.
- Phase 4 is the hard part (bonus).
- Phase 5 is extras.

## Status

Done: camera switching, countdown, 3/4/6 photos, vertical, grid and horizontal strips, 100 filters and 277 stickers in categories with search and Surprise me (it picks a theme such as Seoul 4-cut, Purikura or Bangkok sparkle, then a matching filter, stickers around the edge, strip color and frame), grain/vignette/date-stamp effects, film and rounded frames, drag and resize stickers, per-photo retakes, PNG and GIF download, phone layout, dark mode, online mode (PeerJS, TURN relay, cheer emoji, QR code for the room link).

To do: test online mode on school Wi-Fi and phone data.

## Known problem
Some networks (school wifi, public wifi, some phone data) can block the direct connection in online mode. The fix is a TURN server, but free ones are limited. Test on the real network before the demo.

## Notes
- GitHub Pages is free, with a soft limit of about 100 GB of traffic per month.
- The CSS files load in the order listed in `index.html`, so keep `responsive.css` last.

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
    data/             filters.js, stickers.js, strip.js, themes.js (all the catalog data)
    features/         camera, controls, photos (strip, download, GIF), cheer, online
    vendor/           small MIT libraries (QR code, GIF encoder, PeerJS), loaded when first used
docs/banner.jpeg      README banner
tests/smoke.cjs       browser smoke test, also run by .github/workflows/smoke.yml
```

## Testing

Run the smoke test with `npm i playwright`, `npx playwright install chromium`, then `node tests/smoke.cjs`.
