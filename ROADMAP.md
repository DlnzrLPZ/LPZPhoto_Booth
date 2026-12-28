# Roadmap

The main photo booth features are implemented. The remaining work is mostly real-device and network testing, rather than another large feature phase.

Live site: https://dlnzrlpz.github.io/LPZPhoto_Booth/

## Completed

- [x] Welcome screen and browser-based camera preview
- [x] Camera permission and error messages, including a hint for common in-app browsers
- [x] 3- and 5-second countdowns
- [x] 3, 4 or 6 photos per strip
- [x] Vertical, grid and horizontal layouts
- [x] 100 filters with categories and search
- [x] 277 stickers with categories and search
- [x] Surprise me themes
- [x] Draggable and resizable stickers
- [x] Film grain, vignette, date stamp and screen light
- [x] Blur and colored background replacement options
- [x] Spare shots and individual photo retakes
- [x] Strip colors, captions, frames and date
- [x] PNG and GIF downloads
- [x] Phone share sheet and 4 × 6 print sheet
- [x] Restore the last strip during the same browser tab session
- [x] Light and dark themes
- [x] Two-person online rooms with a room code, link and QR code
- [x] Shared countdown, combined photo strip, cheer emojis and disconnect messages
- [x] Playwright smoke test in GitHub Actions

## Still to test

- [ ] Check saved filter results on a real iPhone, including Safari.
- [ ] Check the camera permission hint and recovery flow inside LINE and Instagram.
- [ ] Test backdrop performance and photo quality on lower-powered phones.
- [ ] Test online rooms on school Wi-Fi, public Wi-Fi and mobile data.
- [ ] Check what happens when a room disconnects during a countdown or retake.
- [ ] Test downloads, the share sheet and print-sheet sizing on both iOS and Android.

## Possible improvements

These are ideas, not committed work:

- [ ] Improve the online connection and make network errors easier to understand.
- [ ] Add more useful recovery messages for interrupted sessions.
- [ ] Review accessibility and keyboard behavior across the controls.
- [ ] Keep an eye on the size and loading time of the sticker and backdrop assets.

## Testing

The automated smoke test runs on pushes and pull requests through GitHub Actions. It uses a simulated camera, so the manual checks above are still important.

See [detail.md](detail.md) for the implementation, project structure and test command.
