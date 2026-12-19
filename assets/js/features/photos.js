import { inkFor, PHOTO_COUNTS } from '../data/strip.js';
import { $, animateChange, session, setShotText, sleep, state } from '../core/state.js';
import { capture } from './camera.js';
import { beep } from './sound.js';
import { forgetStrip, keepStrip, readStrip, restoreStrip } from './keep.js';

const takeButton = $('take');
const downloadButton = $('download');
const resetButton = $('reset');
const gifButton = $('gif');
const count = $('count');
const flash = $('flash');

export function renderStrip() {
  const frames = $('strip').querySelectorAll('.frame');
  frames.forEach((frame, index) => {
    const shot = state.shots[index];
    frame.classList.toggle('full', Boolean(shot));
    frame.replaceChildren();
    if (shot) {
      frame.append(shot);
      const retake = document.createElement('button');
      retake.type = 'button';
      retake.className = 'frame-retake';
      retake.textContent = 'Retake';
      retake.setAttribute('aria-label', `Retake photo ${index + 1}`);
      retake.disabled = state.busy;
      retake.onclick = () => {
        if (state.busy) return;
        if (session.conn?.open) session.conn.send({ type: 'retake', timer: state.timer, index });
        run(state.timer, index);
      };
      frame.append(retake);
    } else {
      frame.textContent = index === state.shots.length ? 'Next photo' : '';
    }
  });
  $('stripCount').textContent = `${state.shots.length} of ${state.count}`;
  downloadButton.disabled = resetButton.disabled = state.busy || state.shots.length === 0;
  gifButton.disabled = state.busy || state.shots.length < 2;
}

export async function run(timer, frameIndex = null) {
  if (state.busy) return;
  if (frameIndex !== null && (!Number.isInteger(frameIndex) || !state.shots[frameIndex])) return;
  timer = [3, 5].includes(Number(timer)) ? Number(timer) : 3;
  state.busy = true;
  if (frameIndex === null) state.shots = [];
  takeButton.disabled = true;
  renderStrip();
  const indexes = frameIndex === null ? Array.from({ length: state.count }, (_, index) => index) : [frameIndex];
  let completed = true;
  try {
    for (const index of indexes) {
      setShotText(`${frameIndex === null ? 'Photo' : 'Retaking photo'} ${index + 1} of ${state.count}`);
      for (let remaining = timer; remaining > 0; remaining--) {
        count.textContent = remaining;
        count.hidden = false;
        beep(660);
        await sleep(1000);
      }
      count.hidden = true;
      state.shots[index] = capture();
      beep(1320, 160);
      renderStrip();
      keepStrip();
      flash.classList.add('on');
      requestAnimationFrame(() => requestAnimationFrame(() => flash.classList.remove('on')));
      await sleep(320);
    }
  } catch {
    completed = false;
    const cameraMessage = $('cameraMsg');
    cameraMessage.textContent = 'The photo could not be captured. Check that your camera is still active.';
    animateChange(cameraMessage);
  } finally {
    count.hidden = true;
    state.busy = false;
    takeButton.disabled = !session.stream;
    setShotText(completed ? (frameIndex === null ? 'Done' : `Photo ${frameIndex + 1} retaken`) : 'Capture failed');
    renderStrip();
  }
}

function downloadStrip() {
  const padding = 40;
  const gap = 20;
  const captionHeight = 90;
  const side = state.frame === 'film' ? padding + 34 : padding;
  const count = state.shots.length;
  const columns = state.layout === 'collage' ? 2 : state.layout === 'horizontal' ? count : 1;
  const rows = Math.ceil(count / columns);
  const frameWidth = { vertical: 560, collage: 420, horizontal: 360 }[state.layout];
  const frameHeight = frameWidth * 3 / 4;
  const width = columns * frameWidth + (columns - 1) * gap + side * 2;
  const height = padding + rows * frameHeight + (rows - 1) * gap + captionHeight;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const background = state.color;
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  if (state.frame === 'film') {
    context.fillStyle = inkFor(background);
    context.globalAlpha = 0.85;
    for (let y = 22; y < height - captionHeight; y += 44) {
      context.beginPath();
      context.roundRect(16, y, 18, 26, 5);
      context.roundRect(width - 34, y, 18, 26, 5);
      context.fill();
    }
    context.globalAlpha = 1;
  }
  state.shots.forEach((shot, index) => {
    const x = side + (index % columns) * (frameWidth + gap);
    const y = padding + Math.floor(index / columns) * (frameHeight + gap);
    context.save();
    if (state.frame === 'round') {
      context.beginPath();
      context.roundRect(x, y, frameWidth, frameHeight, 28);
      context.clip();
    }
    context.drawImage(shot, x, y, frameWidth, frameHeight);
    context.restore();
  });
  context.fillStyle = inkFor(background);
  context.font = "500 28px 'Schibsted Grotesk', system-ui, sans-serif";
  context.textAlign = 'center';
  context.fillText($('caption').value, width / 2, height - captionHeight / 2 + 4, width - padding * 2);
  canvas.toBlob((blob) => save(blob, state.layout === 'vertical' ? 'photo-strip.png' : `photo-${state.layout}.png`));
}

function save(blob, name) {
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(blob);
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 10000);
}

// Ping-pong GIF of the shots (1-2-3-4-3-2), made in the browser with gifenc.
async function downloadGif() {
  const shots = state.shots.filter(Boolean);
  if (shots.length < 2) return;
  gifButton.disabled = true;
  gifButton.textContent = 'Making GIF...';
  try {
    const { GIFEncoder, quantize, applyPalette } = await import('../vendor/gifenc.esm.js');
    const [width, height] = [480, 360];
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const order = [...shots.keys(), ...[...shots.keys()].slice(1, -1).reverse()];
    const gif = GIFEncoder();
    for (const index of order) {
      context.drawImage(shots[index], 0, 0, width, height);
      const { data } = context.getImageData(0, 0, width, height);
      const palette = quantize(data, 256);
      gif.writeFrame(applyPalette(data, palette), width, height, { palette, delay: 500 });
      await sleep(0);
    }
    gif.finish();
    save(new Blob([gif.bytes()], { type: 'image/gif' }), 'photo-booth.gif');
  } catch {
    setShotText('GIF failed');
  } finally {
    gifButton.textContent = 'Download GIF';
    renderStrip();
  }
}

export function setPhotoCount(count) {
  count = Number(count);
  if (!PHOTO_COUNTS.includes(count) || state.busy) return false;
  state.count = count;
  state.shots = [];
  const strip = $('strip');
  strip.querySelectorAll('.frame').forEach((frame) => frame.remove());
  for (let index = 0; index < count; index++) {
    const frame = document.createElement('div');
    frame.className = 'frame';
    strip.insertBefore(frame, $('cap'));
  }
  takeButton.textContent = `Take ${count} photos`;
  setShotText('Ready');
  renderStrip();
  return true;
}

export function initializePhotos() {
  takeButton.onclick = () => {
    if (session.conn?.open) session.conn.send({ type: 'start', timer: state.timer, count: state.count });
    run(state.timer);
  };
  resetButton.onclick = () => {
    state.shots = [];
    forgetStrip();
    setShotText('Ready');
    renderStrip();
  };
  downloadButton.onclick = downloadStrip;
  gifButton.onclick = downloadGif;
  setPhotoCount(state.count);
  initializeRestore();
}

// Refresh keeps the last strip; closing the tab clears it.
function initializeRestore() {
  addEventListener('pagehide', keepStrip);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && keepStrip());
  const saved = readStrip();
  const bar = $('restore');
  if (!saved) return;
  bar.hidden = false;
  const close = () => (bar.hidden = true);
  takeButton.addEventListener('click', close);
  $('restoreNo').onclick = () => {
    forgetStrip();
    close();
  };
  $('restoreYes').onclick = async () => {
    try {
      const shots = await restoreStrip(saved);
      state.shots = shots;
      renderStrip();
      close();
    } catch {
      forgetStrip();
      close();
    }
  };
}
