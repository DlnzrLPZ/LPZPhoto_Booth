# Project details

## What this project is

LPZ's Booth is a browser-based photo booth. It is meant to be quick to open and easy to use: allow the camera, choose a look, take a set of photos, and download the finished strip.

It supports solo sessions and a two-person online room. There is no account system and no application backend of its own.

## Project principles

- Keep the booth free to use.
- Keep the interface simple and avoid unnecessary steps.
- Make it work on phones as well as desktop browsers.
- Prefer browser features and static files over a custom backend.
- Be clear when a browser or network does not support a feature.

## How it works

| Part | Implementation |
| --- | --- |
| Hosting | GitHub Pages serves the static site. |
| Camera | Browser MediaDevices API with `getUserMedia()`. |
| Photo preview and capture | HTML video and canvas. Photos are captured at 1600 × 1200. |
| Filters | CSS filter values, with a canvas pixel-processing fallback for browsers without canvas filter support. |
| Stickers | SVG and emoji/text sticker assets drawn onto the captured photo. |
| Background replacement | MediaPipe Selfie Segmentation, loaded when a backdrop is first selected. |
| Photo strip | Canvas combines the photos, frame, caption and date into a downloadable image. |
| GIF export | A vendored GIF encoder, loaded when needed. |
| Online rooms | PeerJS over WebRTC, with STUN and a configured TURN relay. |
| QR codes | A small vendored QR-code library, loaded when needed. |
| Front end | Plain HTML, CSS and JavaScript modules. No build step or app server. |

The site itself is static, but online rooms rely on PeerJS and external STUN/TURN infrastructure. Those services can have availability and usage limits; the project does not control the networks between two people.

## Features

### Camera and photos

- Front-camera preview with camera permission and error messages.
- 3- or 5-second countdown.
- 3, 4 or 6 photos per strip.
- Optional two spare shots, which can be swapped into the strip.
- Retake an individual photo or retake the full set.
- Pose tips, countdown sounds and a screen-light effect.

### Looks and customization

- 100 camera filters in categories, with search.
- 277 stickers in categories, with search.
- Drag and resize stickers.
- Surprise me selects a theme and applies a matching filter, a group of stickers, a strip color and a frame.
- Film grain, vignette and date-stamp effects.
- Background options: blur, sunset, mint and night. The segmentation files are loaded on first use; background replacement is disabled while paired online.

### Photo strips and export

- Vertical, grid and horizontal layouts.
- Plain, film, rounded and emoji frames.
- Editable caption and strip color.
- PNG and GIF downloads.
- Share sheet on browsers that support sharing files.
- 4 × 6 inch print sheet with two copies of the strip.
- The most recent strip can be restored after a refresh in the same tab using session storage.

### Online mode

One person creates a room and shares its six-character code or room link/QR code. A second person joins. The two camera feeds are shown together, and either person can request a shared countdown. The room also supports cheer emojis and individual photo retakes.

A third person is not accepted into an occupied room. Online connections may fail on networks that restrict peer-to-peer traffic. A TURN relay is configured, but that does not guarantee that every network will allow the connection.

## Project structure

```text
index.html
pages/
  welcome.html       Welcome screen
  home.html          Photo booth interface
components/
  navbar.html
  footer.html
assets/
  css/
    base.css
    chrome.css
    booth.css
    controls.css
    strip.css
    motion.css
    responsive.css
    welcome.css
  images/
    brand/           Light/dark icons and favicons
  js/
    app.js           Starts the booth and loads online mode on demand
    includes.js      Loads page fragments and starts the app
    welcome.js       Welcome screen behavior
    core/            Shared state, theme setup and filter fallback
    data/            Filter, sticker, strip and theme data
    features/        Camera, controls, photos, online, cheer,
                     backdrop, sound and strip restore
    vendor/          Third-party browser libraries
docs/
  banner.jpeg
tests/
  smoke.cjs          Playwright browser smoke test
.github/
  workflows/
    smoke.yml        Runs the smoke test on pushes and pull requests
```

CSS files are loaded in the order listed in `index.html`. Keep that order in mind when changing styles; `welcome.css` is loaded after the shared responsive rules because it styles the welcome screen.

## Run the smoke test

The repository does not use a package manifest. The workflow installs Playwright directly and runs the browser test with Chromium.

From the project root:

```bash
npm install --no-save playwright@1.49.0
npx playwright install chromium
node tests/smoke.cjs
```

The test starts a local server, uses a simulated camera, and checks key booth flows such as filters, stickers, layouts, downloads, sharing, backdrops and online-mode loading. It does not replace testing with real phones, cameras or restricted networks.

## Known limitations and things to check

- Camera access requires a supported browser and a secure context (HTTPS or localhost).
- LINE, Instagram and Facebook in-app browsers may not provide camera access. Open the site in Safari or Chrome instead.
- Background replacement downloads additional model files on first use and may not work in every browser or device.
- Online mode depends on external PeerJS and STUN/TURN services. School Wi-Fi, public Wi-Fi and some mobile networks may still prevent a connection.
- The automated smoke test uses a simulated camera. Test real camera quality, phone behavior and online connections on the devices and networks used for a demo.
