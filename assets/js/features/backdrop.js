import { $, press, setShotText } from '../core/state.js';

// Backdrop swap: cut the person out with MediaPipe (self-hosted, loaded on first tap) and paint a new background.
const BASE = 'assets/js/vendor/selfie/';
const COLORS = { sunset: ['#ff9a8b', '#ff6a88', '#6a3093'], mint: ['#d6efc7', '#7fd1ae', '#2f8f83'], night: ['#0f2027', '#203a43', '#2c5364'] };
const canvas = $('bgCanvas');
const out = canvas.getContext('2d');
const tiny = document.createElement('canvas');
let segmenter;
let loading;
let mode = 'none';
let running = false;

// shortcut: solo mode only (online keeps the plain camera), edges are not softened.
export const backdropOn = () => mode !== 'none' && Boolean(canvas.dataset.ready) && !$('stage').classList.contains('paired');
export const backdropCanvas = canvas;

function load() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = BASE + 'selfie_segmentation.js';
    script.onerror = () => reject(new Error('Failed to load backdrop files.'));
    script.onload = async () => {
      try {
        const next = new window.SelfieSegmentation({ locateFile: (file) => BASE + file });
        next.setOptions({ modelSelection: 1 });
        next.onResults(draw);
        await next.initialize();
        resolve(next);
      } catch (error) {
        reject(error);
      }
    };
    document.head.append(script);
  }).catch((error) => {
    loading = null;
    throw error;
  });
  return loading;
}

function draw({ image, segmentationMask }) {
  const width = Math.min(image.width, 1600); // photos are 1600 wide, so draw no bigger
  const height = Math.round((image.height * width) / image.width);
  if (canvas.width !== width || canvas.height !== height) [canvas.width, canvas.height] = [width, height];
  out.save();
  out.clearRect(0, 0, width, height);
  out.drawImage(segmentationMask, 0, 0, width, height);
  out.globalCompositeOperation = 'source-in';
  out.drawImage(image, 0, 0, width, height);
  out.globalCompositeOperation = 'destination-over';
  if (mode === 'blur') {
    // shrink then stretch: a blur that also works where canvas filter does not (older iPhones)
    if (tiny.width !== width >> 4) [tiny.width, tiny.height] = [width >> 4, height >> 4];
    tiny.getContext('2d').drawImage(image, 0, 0, tiny.width, tiny.height);
    out.drawImage(tiny, 0, 0, width, height);
  } else {
    const gradient = out.createLinearGradient(0, 0, width, height);
    COLORS[mode].forEach((color, index, all) => gradient.addColorStop(index / (all.length - 1), color));
    out.fillStyle = gradient;
    out.fillRect(0, 0, width, height);
  }
  out.restore();
  canvas.dataset.ready = '1';
}

async function loop() {
  if (running) return;
  running = true;
  const video = $('video');
  while (mode !== 'none') {
    if (video.readyState >= 2 && !$('stage').classList.contains('paired')) {
      try { await segmenter.send({ image: video }); } catch {}
    }
    canvas.hidden = !backdropOn();
    canvas.style.transform = video.style.transform; // same mirror and filter as the live video
    canvas.style.filter = video.style.filter;
    await new Promise(requestAnimationFrame);
  }
  running = false;
}

export function initializeBackdrop() {
  const group = $('backdrops');
  group.onclick = async (event) => {
    const button = event.target.closest('[data-bg]');
    if (!button) return;
    const next = button.dataset.bg === mode ? 'none' : button.dataset.bg;
    if (next !== 'none' && !segmenter) {
      setShotText('Loading backdrop (about 6 MB)...');
      try {
        segmenter = await load();
        setShotText('Ready');
      } catch {
        return setShotText("Backdrop doesn't work in this browser");
      }
    }
    mode = next;
    press(group, next === 'none' ? null : button);
    if (next === 'none') {
      canvas.hidden = true;
      delete canvas.dataset.ready;
    } else loop();
  };
}
