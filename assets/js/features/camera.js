import { FILTERS } from '../data/filters.js';
import { getSticker } from '../data/stickers.js';
import { backdropCanvas, backdropOn } from './backdrop.js';
import { $, animateChange, session, state, stampText } from '../core/state.js';
import { applyCssFilter, canvasFilterSupported } from '../core/pixelfilter.js';

const video = $('video');
const remote = $('remote');
const stage = $('stage');
const takeButton = $('take');

// LINE, Instagram and Facebook open links in their own browser, where the camera may not work
const inApp = /\bLine\/|Instagram|FBAN|FBAV/.test(navigator.userAgent);

function showNotice(text) {
  $('noticeText').textContent = inApp ? `${text} If you opened this inside LINE, Instagram or Facebook, open it in Safari or Chrome instead.` : text;
  $('notice').hidden = false;
}

export async function startCamera() {
  $('notice').hidden = true;
  if (!navigator.mediaDevices?.getUserMedia) {
    return showNotice("This browser can't open the camera. Open the site over https, or use a current Chrome, Firefox or Safari.");
  }
  try {
    session.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1440 } },
      audio: false,
    });
    video.srcObject = session.stream;
    takeButton.disabled = false;
  } catch {
    showNotice('The camera is blocked. Allow camera access for this site in your browser, then press Try again.');
  }
}

function drawCover(context, source, x, y, width, height, mirror) {
  const [fullWidth, fullHeight] = [source.videoWidth || source.width, source.videoHeight || source.height]; // video or backdrop canvas
  const scale = Math.max(width / fullWidth, height / fullHeight);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  context.save();
  context.translate(mirror ? x + width : x, y);
  if (mirror) context.scale(-1, 1);
  context.drawImage(
    source,
    (fullWidth - sourceWidth) / 2,
    (fullHeight - sourceHeight) / 2,
    sourceWidth,
    sourceHeight,
    0,
    0,
    width,
    height
  );
  context.restore();
}

let grainTile;
function addGrain(context, width, height) {
  if (!grainTile) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 128;
    const tileContext = tile.getContext('2d');
    const noise = tileContext.createImageData(128, 128);
    for (let i = 0; i < noise.data.length; i += 4) noise.data.set([0, 0, 0, 255].fill(Math.random() * 255, 0, 3), i);
    tileContext.putImageData(noise, 0, 0);
    grainTile = context.createPattern(tile, 'repeat');
  }
  context.globalAlpha = 0.16;
  context.fillStyle = grainTile;
  context.fillRect(0, 0, width, height);
  context.globalAlpha = 1;
}

function addVignette(context, width, height) {
  const glow = context.createRadialGradient(width / 2, height / 2, height * 0.35, width / 2, height / 2, height * 0.85);
  glow.addColorStop(0, 'rgba(0,0,0,0)');
  glow.addColorStop(1, 'rgba(0,0,0,0.6)');
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
}

function addStamp(context, width, height) {
  context.font = "bold 30px 'Courier New', monospace";
  context.textAlign = 'right';
  context.fillStyle = '#ff8a1f';
  context.shadowColor = 'rgba(255,120,0,0.6)';
  context.shadowBlur = 6;
  context.fillText(stampText(), width - 24, height - 24);
  context.shadowBlur = 0;
}

export function capture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1200;
  const context = canvas.getContext('2d');
  context.scale(2, 2); // 1600x1200 photo, drawn in 800x600 units
  drawFrame(context, canvas);
  return canvas;
}

// One finished picture of what the camera sees; used for photos and for the video clip.
export function drawFrame(context, canvas) {
  const width = 800;
  const height = 600;
  const paired = stage.classList.contains('paired');
  const photoWidth = paired ? width / 2 : width;
  context.filter = FILTERS[state.filter][1];
  drawCover(context, backdropOn() ? backdropCanvas : video, 0, 0, photoWidth, height, true);
  if (paired) drawCover(context, remote, photoWidth, 0, photoWidth, height, false);
  context.filter = 'none';
  // getImageData ignores the context scale, so pass the real canvas size
  if (!canvasFilterSupported) applyCssFilter(context, canvas.width, canvas.height, FILTERS[state.filter][1]);
  if (state.effects.has('grain')) addGrain(context, width, height);
  if (state.effects.has('vignette')) addVignette(context, width, height);
  for (const id of state.stickers) {
    const sticker = getSticker(id);
    context.drawImage(session.stickerImages[id], sticker.x * photoWidth, sticker.y * height, sticker.w * photoWidth, sticker.w * photoWidth);
  }
  if (state.effects.has('stamp')) addStamp(context, width, height);
}
