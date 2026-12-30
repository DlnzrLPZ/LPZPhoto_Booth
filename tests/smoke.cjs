// Smoke test: node tests/smoke.cjs  (needs `npm i playwright` and `npx playwright install chromium`)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpeg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!file.startsWith(root) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }).end(fs.readFileSync(file));
});

const failures = [];
const check = (ok, name, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ' - ' + detail : ''}`);
  if (!ok) failures.push(name);
};

(async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const context = await browser.newContext({ permissions: ['camera'], viewport: { width: 1280, height: 1100 }, acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.route(/googleapis|gstatic/, (route) => route.abort());

  // pretend to be a phone that can share files, and remember what was shared
  await page.addInitScript(() => {
    navigator.canShare = () => true;
    navigator.share = async (data) => { window.__shared = data.files.map((file) => `${file.name}:${file.type}:${file.size > 1000}`); };
  });
  await page.goto(url);
  await page.waitForSelector('#take');
  await page.waitForFunction(() => !document.getElementById('take').disabled, null, { timeout: 15000 });

  const filterTabs = await page.$$eval('#filterCats .chip', (items) => items.length);
  const stickerTabs = await page.$$eval('#stickerCats .chip', (items) => items.length);
  check(filterTabs >= 13 && stickerTabs >= 16, 'category tabs', `${filterTabs} filter, ${stickerTabs} sticker`);

  await page.click('#searchToggle');
  await page.fill('#search', 'grunge');
  const message = await page.textContent('#searchMsg');
  check(/^[1-9]\d* filters/.test(message), 'search finds filters', message);
  await page.fill('#search', '');
  check((await page.textContent('#searchMsg')) === '', 'search clears');

  await page.click('#surprise');
  const pressed = await page.$$eval('#stickerBtns button[aria-pressed="true"]', (items) => items.length);
  check(pressed >= 3 && pressed <= 6, 'surprise me picks 3-5 stickers and maybe a prop', String(pressed));
  const look = await page.textContent('#filterText');
  check(/Filter: .+ \u00b7 .+/.test(look), 'surprise me shows its theme', look);
  // every theme only names filters, stickers, colors and frames that exist
  const missing = await page.evaluate(async () => {
    const load = (file) => import(`/assets/js/data/${file}.js`);
    const [{ THEMES }, { FILTERS }, stickers, { STRIP_COLORS }] = await Promise.all(['themes', 'filters', 'stickers', 'strip'].map(load));
    const has = (category, label) => stickers.getStickersInCategory(category).some(([, sticker]) => sticker.label === label);
    return THEMES.flatMap((theme) => [
      ...theme.filters.filter((id) => !FILTERS[id]),
      ...Object.entries(theme.stickers).flatMap(([category, labels]) => labels.filter((label) => !has(category, label))),
      ...Object.entries(theme.words).flatMap(([category, labels]) => labels.filter((label) => !has(category, label))),
      ...theme.props.filter((label) => !has('Props', label) && !has('Doodle', label)),
      ...theme.looks.flatMap(([color, frame]) => [
        ...(STRIP_COLORS.includes(color) ? [] : [color]),
        ...(document.querySelector(`[data-frame="${frame}"]`) ? [] : [frame]),
      ]),
    ]);
  });
  check(missing.length === 0, 'surprise themes only use things that exist', missing.join(', '));
  await page.click('#tabs [data-tab="stickers"]'); // Clear shows on the Stickers tab only
  await page.click('#clearStickers');
  check((await page.$$eval('#stickerBtns button[aria-pressed="true"]', (items) => items.length)) === 0, 'clear stickers');

  await page.click('#modes [data-mode="online"]');
  await page.waitForFunction(() => typeof window.Peer === 'function', null, { timeout: 8000 });
  check(true, 'peerjs loads from assets/js/vendor');
  await page.click('#cheers .ib >> nth=0');
  check((await page.$$('#stage .cheer')).length === 1, 'cheer emoji floats');
  await page.click('#modes [data-mode="solo"]');

  const qr = await page.evaluate(async () => {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/js/vendor/qrcode.min.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    const code = window.qrcode(0, 'M');
    code.addData('https://example.com/?room=ABC234');
    code.make();
    return code.createSvgTag({ cellSize: 4 });
  });
  check(qr.startsWith('<svg'), 'qr code renders');

  async function takeAndCheck(count, layout) {
    await page.click(`#count-picker [data-count="${count}"]`);
    await page.click(`#layout-picker [data-layout="${layout}"]`);
    await page.click('#take');
    await page.waitForFunction((n) => document.querySelectorAll('.frame.full').length === n, count, { timeout: 60000 });
    check((await page.$$('.frame')).length === count, `${count} photos, ${layout} layout`);
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#download')]);
    const file = await download.path();
    const png = fs.readFileSync(file);
    check(png.subarray(1, 4).toString() === 'PNG' && png.readUInt32BE(16) >= 1000, `${layout} png downloads`, `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`);
    return png;
  }

  await page.click('.opts summary');
  const swatches = () => page.$$eval('#swatches .swatch', (items) => items.filter((item) => item.offsetParent).length);
  const fewColors = await swatches();
  // 5 shown, plus the chosen color when Surprise me picked one from the hidden row
  check(fewColors === 5 || fewColors === 6, 'strip colors collapsed to 5', String(fewColors));
  await page.click('#moreColors');
  const allColors = await swatches();
  check(allColors === 14, 'More shows all 14 colors', String(allColors));

  await takeAndCheck(3, 'vertical');
  await page.click('#tabs [data-tab="effects"]');
  await page.click('#effects [data-fx="grain"]');
  await page.click('#frame-picker [data-frame="film"]');
  await takeAndCheck(4, 'horizontal');
  await takeAndCheck(6, 'collage');

  // spare shots: take 3 + 2 spares, swap a spare into the strip, emoji frame downloads
  check(Boolean(await page.$eval('#cap', (el) => el.dataset.date)), 'date shows under the caption');
  await page.click('#count-picker [data-count="3"]');
  await page.click('#layout-picker [data-layout="vertical"]');
  await page.click('#spare-picker [data-spare="2"]');
  await page.click('#take');
  await page.waitForFunction(() => !document.getElementById('pose').hidden, null, { timeout: 8000 });
  check((await page.textContent('#pose')) === 'Polite smile', 'pose tip shows during the countdown');
  await page.waitForFunction(() => document.getElementById('shotText').textContent === 'Done', null, { timeout: 90000 });
  check((await page.$$('#spares .spare')).length === 2, '2 spare shots after a 3 photo strip');
  const firstShot = () => page.$eval('#strip .frame canvas', (c) => c.toDataURL().slice(-80));
  const before = await firstShot();
  const spareShot = await page.$eval('#spares .spare canvas', (c) => c.toDataURL().slice(-80));
  await page.click('#spares .spare >> nth=0');
  await page.click('#strip .frame >> nth=0', { position: { x: 10, y: 10 } });
  check((await firstShot()) === spareShot || before === spareShot, 'tapping a spare then a photo swaps them');
  await page.click('#spare-picker [data-spare="0"]');
  await page.click('#frame-picker [data-frame="hearts"]');
  check(await page.$eval('#strip', (el) => el.classList.contains('emoji')), 'hearts frame shows on the strip');
  const [hearts] = await Promise.all([page.waitForEvent('download'), page.click('#download')]);
  check(fs.readFileSync(await hearts.path()).subarray(1, 4).toString() === 'PNG', 'hearts strip downloads');

  check(await page.isVisible('#share'), 'Share button shows when the browser can share files');
  await page.click('#share');
  await page.waitForFunction(() => window.__shared, null, { timeout: 5000 });
  check((await page.evaluate(() => window.__shared[0])).startsWith('photo-strip.png:image/png:true'), 'Share sends the strip as a png file');
  const [sheet] = await Promise.all([page.waitForEvent('download'), page.click('#printSheet')]);
  const sheetPng = fs.readFileSync(await sheet.path());
  check(sheetPng.readUInt32BE(16) === 1200 && sheetPng.readUInt32BE(20) === 1800, 'print sheet is a 1200x1800 (4x6 in) png');

  const [story] = await Promise.all([page.waitForEvent('download'), page.click('#story')]);
  const storyPng = fs.readFileSync(await story.path());
  check(storyPng.readUInt32BE(16) === 1080 && storyPng.readUInt32BE(20) === 1920, 'story is a 1080x1920 png');
  check((await page.inputValue('#caption')) === `LPZ's Booth ${new Date().getFullYear()}`, 'caption carries the current year');

  await page.evaluate(() => document.querySelector('[data-font="hand"]').click());
  check(await page.evaluate(async () => (await document.fonts.load("700 40px 'LPZ Hand'")).length === 1), 'handwritten caption font loads');
  check((await page.evaluate(() => document.getElementById('cap').style.fontFamily)).includes('LPZ Hand'), 'caption uses the chosen font');
  const [clip] = await Promise.all([page.waitForEvent('download'), page.click('#clip')]);
  check(/\.(mp4|webm)$/.test(clip.suggestedFilename()) && fs.statSync(await clip.path()).size > 20000, 'video clip downloads');

  // screen light: page goes bright only while shooting
  await page.click('#tabs [data-tab="effects"]');
  await page.click('[data-fx="light"]');
  await page.click('#take');
  await page.waitForFunction(() => document.body.classList.contains('lit'), null, { timeout: 5000 });
  check(true, 'screen light turns on while shooting');
  await page.waitForFunction(() => document.getElementById('shotText').textContent === 'Done', null, { timeout: 90000 });
  check(!(await page.$eval('body', (el) => el.classList.contains('lit'))), 'screen light turns off after shooting');
  await page.click('[data-fx="light"]');

  // backdrop: files load only when a backdrop is tapped; it shows, or says plainly that it cannot run here
  check(!requests.some((u) => u.includes('selfie_segmentation')), 'backdrop files are not downloaded before a backdrop is chosen');
  await page.click('#tabs [data-tab="effects"]');
  await page.click('[data-bg="mint"]');
  await page.waitForFunction(
    () => !document.getElementById('bgCanvas').hidden || document.getElementById('shotText').textContent.includes("doesn't work"),
    null, { timeout: 60000 }
  );
  check(await page.$eval('#bgCanvas', (el) => !el.hidden) || (await page.textContent('#shotText')).includes("doesn't work"), 'backdrop shows or fails with a clear message');
  await page.click('[data-bg="mint"]');

  const [gif] = await Promise.all([page.waitForEvent('download'), page.click('#gif')]);
  check(fs.readFileSync(await gif.path()).subarray(0, 6).toString() === 'GIF89a', 'gif downloads');

  check(errors.length === 0, 'no page errors', errors.join('; '));
  await browser.close();
  server.close();
  if (failures.length) {
    console.log(`\n${failures.length} failed`);
    process.exit(1);
  }
  console.log('\nall passed');
})().catch((error) => {
  console.error('FAIL', error.message);
  process.exit(1);
});
