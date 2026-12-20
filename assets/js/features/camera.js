import { FILTERS } from '../data/filters.js';
import { getSticker } from '../data/stickers.js';
import { backdropCanvas, backdropOn } from './backdrop.js';
import { $, animateChange, session, state, stampText } from '../core/state.js';
import { applyCssFilter, canvasFilterSupported } from '../core/pixelfilter.js';

const video = $('video');
const remote = $('remote');
const stage = $('stage');
const takeButton = $('take');
const switchCameraButton = $('switchCamera');

function showNotice(text) {
  $('noticeText').textContent = text;
  $('notice').hidden = false;
}

export async function startCamera() {
  $('notice').hidden = true;
  if (!navigator.mediaDevices?.getUserMedia) {
    return showNotice("This browser can't open the camera. Open the site over https, or use a current Chrome, Firefox or Safari.");
  }
  try {
    session.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false,
    });
    video.srcObject = session.stream;
    session.cameraFacing = session.stream.getVideoTracks()[0]?.getSettings().facingMode || 'user';
    updateCameraControl();
    takeButton.disabled = false;
    switchCameraButton.disabled = false;
  } catch {
    showNotice('The camera is blocked. Allow camera access for this site in your browser, then press Try again.');
  }
}

function updateCameraControl() {
  switchCameraButton.textContent = session.cameraFacing === 'environment' ? 'Use front camera' : 'Use rear camera';
  video.style.transform = session.cameraFacing === 'environment' ? 'none' : 'scaleX(-1)';
  $('cameraMsg').textContent = session.cameraFacing === 'environment' ? 'Rear camera' : 'Front camera';
  $('cameraNotice').hidden = true;
}

export async function switchCamera() {
  if (!session.stream || state.busy || session.switchingCamera) return;
  session.switchingCamera = true;
  switchCameraButton.disabled = true;
  const oldStream = session.stream;
  const oldTrack = oldStream.getVideoTracks()[0];
  const nextFacing = session.cameraFacing === 'environment' ? 'user' : 'environment';
  let nextStream;
  const changedSenders = [];
  try {
    nextStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { exact: nextFacing }, width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false,
    });
    const nextTrack = nextStream.getVideoTracks()[0];
    if (!nextTrack) throw new Error('No video track was returned.');

    for (const call of session.mediaCalls) {
      const sender = call.peerConnection?.getSenders().find((item) => item.track?.kind === 'video');
      if (!sender) throw new Error('The online video connection is not ready to switch cameras.');
      await sender.replaceTrack(nextTrack);
      changedSenders.push(sender);
    }

    session.stream = nextStream;
    session.cameraFacing = nextFacing;
    video.srcObject = nextStream;
    updateCameraControl();
    oldStream.getTracks().forEach((track) => track.stop());
  } catch {
    for (const sender of changedSenders) {
      try { await sender.replaceTrack(oldTrack); } catch {}
    }
    nextStream?.getTracks().forEach((track) => track.stop());
    const message = `Couldn't open the ${nextFacing === 'environment' ? 'rear' : 'front'} camera. Keeping the current camera.`;
    $('cameraMsg').textContent = message;
    $('cameraNotice').textContent = message;
    $('cameraNotice').hidden = false;
    animateChange($('cameraMsg'));
  } finally {
    session.switchingCamera = false;
    switchCameraButton.disabled = false;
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
  const width = 800;
  const height = 600;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const paired = stage.classList.contains('paired');
  const photoWidth = paired ? width / 2 : width;
  context.filter = FILTERS[state.filter][1];
  drawCover(context, backdropOn() ? backdropCanvas : video, 0, 0, photoWidth, height, session.cameraFacing !== 'environment');
  if (paired) drawCover(context, remote, photoWidth, 0, photoWidth, height, false);
  context.filter = 'none';
  if (!canvasFilterSupported) applyCssFilter(context, width, height, FILTERS[state.filter][1]);
  if (state.effects.has('grain')) addGrain(context, width, height);
  if (state.effects.has('vignette')) addVignette(context, width, height);
  for (const id of state.stickers) {
    const sticker = getSticker(id);
    context.drawImage(session.stickerImages[id], sticker.x * photoWidth, sticker.y * height, sticker.w * photoWidth, sticker.w * photoWidth);
  }
  if (state.effects.has('stamp')) addStamp(context, width, height);
  return canvas;
}
