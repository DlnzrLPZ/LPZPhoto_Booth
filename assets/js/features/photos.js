import { inkFor, SHOTS } from '../data/catalog.js';
import { $, animateChange, session, setShotText, sleep, state } from '../core/state.js';
import { capture } from './camera.js';

const takeButton = $('take');
const downloadButton = $('download');
const resetButton = $('reset');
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
  $('stripCount').textContent = `${state.shots.length} of ${SHOTS}`;
  downloadButton.disabled = resetButton.disabled = state.busy || state.shots.length === 0;
}

export async function run(timer, frameIndex = null) {
  if (state.busy) return;
  if (frameIndex !== null && (!Number.isInteger(frameIndex) || !state.shots[frameIndex])) return;
  timer = [3, 5].includes(Number(timer)) ? Number(timer) : 3;
  state.busy = true;
  if (frameIndex === null) state.shots = [];
  takeButton.disabled = true;
  renderStrip();
  const indexes = frameIndex === null ? Array.from({ length: SHOTS }, (_, index) => index) : [frameIndex];
  let completed = true;
  try {
    for (const index of indexes) {
      setShotText(`${frameIndex === null ? 'Photo' : 'Retaking photo'} ${index + 1} of ${SHOTS}`);
      for (let remaining = timer; remaining > 0; remaining--) {
        count.textContent = remaining;
        count.hidden = false;
        await sleep(1000);
      }
      count.hidden = true;
      state.shots[index] = capture();
      renderStrip();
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
  const collage = state.layout === 'collage';
  const film = state.frame === 'film';
  const side = film ? padding + 34 : padding;
  const frameWidth = collage ? 420 : 560;
  const frameHeight = frameWidth * 3 / 4;
  const width = collage ? frameWidth * 2 + gap + side * 2 : frameWidth + side * 2;
  const height = collage
    ? frameHeight * 2 + gap + padding + captionHeight
    : padding + SHOTS * frameHeight + (SHOTS - 1) * gap + captionHeight;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const background = state.color;
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  if (film) {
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
    const x = collage ? side + (index % 2) * (frameWidth + gap) : side;
    const y = collage ? padding + Math.floor(index / 2) * (frameHeight + gap) : padding + index * (frameHeight + gap);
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
  canvas.toBlob((blob) => {
    const anchor = document.createElement('a');
    anchor.href = URL.createObjectURL(blob);
    anchor.download = collage ? 'photo-collage.png' : 'photo-strip.png';
    anchor.click();
    URL.revokeObjectURL(anchor.href);
  });
}

export function initializePhotos() {
  takeButton.onclick = () => {
    if (session.conn?.open) session.conn.send({ type: 'start', timer: state.timer });
    run(state.timer);
  };
  resetButton.onclick = () => {
    state.shots = [];
    setShotText('Ready');
    renderStrip();
  };
  downloadButton.onclick = downloadStrip;
  renderStrip();
}
