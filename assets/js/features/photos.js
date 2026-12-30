import { EMOJI_FRAMES, FONTS, inkFor, PHOTO_COUNTS, POSES, POSES_PAIR } from '../data/strip.js';
import { $, animateChange, press, session, setShotText, sleep, state, stampText } from '../core/state.js';
import { capture } from './camera.js';
import { forgetClip, startClip } from './clip.js';
import { beep } from './sound.js';
import { forgetStrip, keepStrip, readStrip, restoreStrip } from './keep.js';

const takeButton = $('take');
const downloadButton = $('download');
const resetButton = $('reset');
const gifButton = $('gif');
const count = $('count');
const flash = $('flash');
const pose = $('pose');
let pickedSpare = null; // spare shot waiting to be swapped into the strip

export function renderStrip() {
  const frames = $('strip').querySelectorAll('.frame');
  frames.forEach((frame, index) => {
    const shot = state.shots[index];
    frame.classList.toggle('full', Boolean(shot));
    frame.replaceChildren();
    frame.onclick = null;
    if (shot) {
      frame.append(shot);
      frame.onclick = (event) => {
        if (pickedSpare === null || state.busy || event.target.closest('.frame-retake')) return;
        [state.shots[index], state.spares[pickedSpare]] = [state.spares[pickedSpare], state.shots[index]];
        pickedSpare = null;
        renderStrip();
        keepStrip();
      };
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
  $('strip').classList.toggle('swapping', pickedSpare !== null);
  const tray = $('spares');
  tray.hidden = !state.spares.length || state.busy;
  tray.querySelector('.spare-list').replaceChildren(...state.spares.map((shot, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'spare';
    button.setAttribute('aria-label', `Spare photo ${index + 1}`);
    button.setAttribute('aria-pressed', pickedSpare === index);
    button.onclick = () => {
      pickedSpare = pickedSpare === index ? null : index;
      renderStrip();
    };
    button.append(shot);
    return button;
  }));
  $('stripCount').textContent = `${state.shots.length} of ${state.count}`;
  for (const button of [downloadButton, resetButton, $('share'), $('printSheet'), $('story')]) button.disabled = state.busy || state.shots.length === 0;
  gifButton.disabled = state.busy || state.shots.length < 2;
}

export async function run(timer, frameIndex = null) {
  if (state.busy) return;
  if (frameIndex !== null && (!Number.isInteger(frameIndex) || !state.shots[frameIndex])) return;
  timer = [3, 5].includes(Number(timer)) ? Number(timer) : 3;
  stopWaiting();
  state.busy = true;
  if (frameIndex === null) {
    state.shots = [];
    state.spares = [];
  }
  pickedSpare = null;
  takeButton.disabled = true;
  document.body.classList.toggle('lit', state.effects.has('light'));
  renderStrip();
  const total = frameIndex === null ? state.count + state.spare : state.count;
  const indexes = frameIndex === null ? Array.from({ length: total }, (_, index) => index) : [frameIndex];
  let completed = true;
  if (frameIndex === null) forgetClip();
  const endClip = frameIndex === null ? startClip() : () => {};
  try {
    for (const index of indexes) {
      setShotText(`${frameIndex === null ? 'Photo' : 'Retaking photo'} ${index + 1} of ${total}`);
      if (state.effects.has('poses')) {
        const tips = $('stage').classList.contains('paired') ? POSES_PAIR : POSES;
        pose.textContent = tips[index % tips.length];
        pose.hidden = false;
      }
      for (let remaining = timer; remaining > 0; remaining--) {
        count.textContent = remaining;
        count.hidden = false;
        beep(660);
        await sleep(1000);
      }
      count.hidden = true;
      pose.hidden = true;
      const shot = capture();
      if (index < state.count) state.shots[index] = shot;
      else state.spares[index - state.count] = shot;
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
    endClip(completed);
    document.body.classList.remove('lit');
    count.hidden = true;
    pose.hidden = true;
    state.busy = false;
    takeButton.disabled = !session.stream;
    setShotText(completed ? (frameIndex === null ? 'Done' : `Photo ${frameIndex + 1} retaken`) : 'Capture failed');
    renderStrip();
    if (completed && frameIndex === null) {
      const strip = $('strip');
      strip.classList.remove('drop');
      void strip.offsetWidth;
      strip.classList.add('drop');
      // on a phone the strip is below the camera, so bring it into view
      if (matchMedia('(max-width:640px)').matches) strip.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}

// Online: the one who presses Take asks first, and both start when the friend taps Ready.
let waiting = null;
let askTimer = null;

function stopWaiting() {
  clearTimeout(waiting);
  clearTimeout(askTimer);
  waiting = askTimer = null;
  $('ready').hidden = true;
}

function startNow() {
  if (session.conn?.open) session.conn.send({ type: 'start', timer: state.timer, count: state.count, spare: state.spare });
  run(state.timer);
}

function askFriend() {
  session.conn.send({ type: 'ask' });
  takeButton.disabled = true;
  setShotText('Waiting for your friend...');
  waiting = setTimeout(() => {
    waiting = null;
    takeButton.disabled = state.busy || !session.stream;
    setShotText('Friend did not answer');
  }, 20000);
}

export function friendAsks() {
  if (state.busy) return;
  if (waiting) return startNow(); // both pressed Take at once
  $('ready').hidden = false;
  clearTimeout(askTimer);
  askTimer = setTimeout(() => ($('ready').hidden = true), 20000);
}

export function friendReady() {
  if (waiting) startNow();
}

function buildStrip() {
  const padding = 40;
  const gap = 20;
  const captionHeight = 90;
  const sided = state.frame === 'film' || state.frame in EMOJI_FRAMES;
  const side = sided ? padding + 34 : padding;
  const count = state.shots.length;
  const columns = state.layout === 'collage' ? 2 : state.layout === 'horizontal' ? count : 1;
  const rows = Math.ceil(count / columns);
  const frameWidth = { vertical: 560, collage: 420, horizontal: 360 }[state.layout];
  const frameHeight = frameWidth * 3 / 4;
  const width = columns * frameWidth + (columns - 1) * gap + side * 2;
  const height = padding + rows * frameHeight + (rows - 1) * gap + captionHeight;
  const canvas = document.createElement('canvas');
  // 3x for sharp downloads, capped at 16 MP because iPhones refuse bigger canvases
  const scale = Math.min(3, Math.sqrt(16e6 / (width * height)));
  canvas.width = Math.floor(width * scale);
  canvas.height = Math.floor(height * scale);
  const context = canvas.getContext('2d');
  context.scale(scale, scale);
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
  } else if (EMOJI_FRAMES[state.frame]) {
    context.font = '22px sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    for (let y = 22; y < height - captionHeight; y += 44) {
      context.fillText(EMOJI_FRAMES[state.frame], 25, y + 13);
      context.fillText(EMOJI_FRAMES[state.frame], width - 25, y + 13);
    }
    context.textBaseline = 'alphabetic';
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
  const [weight, size, family] = FONTS[state.font];
  context.font = `${weight} ${size}px ${family}`;
  context.textAlign = 'center';
  context.fillText($('caption').value, width / 2, height - captionHeight / 2 + 4, width - padding * 2);
  context.font = "400 18px 'Schibsted Grotesk', system-ui, sans-serif";
  context.globalAlpha = 0.6;
  context.fillText(stampText(), width / 2, height - 14);
  context.globalAlpha = 1;
  return canvas;
}

const stripName = () => (state.layout === 'vertical' ? 'photo-strip.png' : `photo-${state.layout}.png`);

function downloadStrip() {
  buildStrip().toBlob((blob) => save(blob, stripName()));
}

// Phone share sheet (Line, Instagram...). shortcut: if the browser refuses, it downloads instead.
function shareStrip() {
  buildStrip().toBlob(async (blob) => {
    try {
      await navigator.share({ files: [new File([blob], stripName(), { type: 'image/png' })], title: $('caption').value });
    } catch (error) {
      if (error.name !== 'AbortError') save(blob, stripName());
    }
  });
}

// 4x6 inch sheet at 300 dpi with two copies, for a print shop to cut apart.
function printSheet() {
  const strip = buildStrip();
  const wide = strip.width > strip.height;
  const sheet = document.createElement('canvas');
  sheet.width = 1200;
  sheet.height = 1800;
  const context = sheet.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, 1200, 1800);
  const cells = wide ? [[0, 0, 1200, 900], [0, 900, 1200, 900]] : [[0, 0, 600, 1800], [600, 0, 600, 1800]];
  for (const [x, y, width, height] of cells) {
    const scale = Math.min((width - 40) / strip.width, (height - 40) / strip.height);
    const [w, h] = [strip.width * scale, strip.height * scale];
    context.drawImage(strip, x + (width - w) / 2, y + (height - h) / 2, w, h);
  }
  sheet.toBlob((blob) => save(blob, 'photo-print-4x6.png'));
}

// 1080x1920 picture for Instagram or LINE stories: the strip centred on a plain backdrop.
function saveStory() {
  const strip = buildStrip();
  const story = document.createElement('canvas');
  story.width = 1080;
  story.height = 1920;
  const context = story.getContext('2d');
  // light backdrop behind a dark strip, dark behind a light one, so the edge always shows
  context.fillStyle = inkFor(state.color) === '#ffffff' ? '#E7E3DB' : '#121214';
  context.fillRect(0, 0, 1080, 1920);
  // leave the top and bottom clear, where story apps put their own buttons
  const scale = Math.min(920 / strip.width, 1520 / strip.height);
  const [width, height] = [strip.width * scale, strip.height * scale];
  context.shadowColor = 'rgba(0,0,0,0.25)';
  context.shadowBlur = 40;
  context.shadowOffsetY = 16;
  context.drawImage(strip, (1080 - width) / 2, (1920 - height) / 2, width, height);
  story.toBlob((blob) => save(blob, 'photo-story.png'));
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
  state.spares = [];
  pickedSpare = null;
  forgetClip();
  press($('count-picker'), $('count-picker').querySelector(`[data-count="${count}"]`));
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

export function setSpare(spare) {
  spare = Number(spare);
  if (![0, 2].includes(spare) || state.busy) return false;
  state.spare = spare;
  press($('spare-picker'), $('spare-picker').querySelector(`[data-spare="${spare}"]`));
  return true;
}

export function initializePhotos() {
  $('cap').dataset.date = stampText();
  takeButton.onclick = () => (session.conn?.open ? askFriend() : startNow());
  $('readyYes').onclick = () => {
    stopWaiting();
    session.conn?.send({ type: 'ready' });
  };
  resetButton.onclick = () => {
    state.shots = [];
    state.spares = [];
    pickedSpare = null;
    forgetClip();
    forgetStrip();
    setShotText('Ready');
    renderStrip();
  };
  downloadButton.onclick = downloadStrip;
  $('share').hidden = !navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] });
  $('share').onclick = shareStrip;
  $('printSheet').onclick = printSheet;
  $('story').onclick = saveStory;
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
