// Behind-the-scenes clip: records the camera, countdown and pose tips while a strip is being shot.
import { drawFrame } from './camera.js';
import { canvasFilterSupported } from '../core/pixelfilter.js';
import { $, state } from '../core/state.js';

const button = $('clip');
const type = window.MediaRecorder && HTMLCanvasElement.prototype.captureStream
  ? ['video/mp4', 'video/webm'].find((item) => MediaRecorder.isTypeSupported(item))
  : undefined;
let video = null;

export function forgetClip() {
  video = null;
  button.hidden = true;
}

button.onclick = () => {
  if (!video) return;
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(video);
  anchor.download = `photo-booth.${type.split('/')[1]}`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 10000);
};

function drawText(context, text, y, size) {
  context.font = `600 ${size}px 'Schibsted Grotesk', system-ui, sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = '#fff';
  context.shadowColor = 'rgba(0,0,0,0.6)';
  context.shadowBlur = 12;
  context.fillText(text, 400, y);
  context.shadowBlur = 0;
}

// Returns a function that ends the recording; pass true to keep the video.
export function startClip() {
  if (!type || !state.effects.has('clip')) return () => {};
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const context = canvas.getContext('2d', { willReadFrequently: !canvasFilterSupported });
    context.scale(0.8, 0.8); // drawn in the same 800x600 units as a photo
    const draw = () => {
      try {
        drawFrame(context, canvas);
        if (!$('count').hidden) drawText(context, $('count').textContent, 300, 140);
        if (!$('pose').hidden) drawText(context, $('pose').textContent, 560, 34);
        if ($('flash').classList.contains('on')) {
          context.fillStyle = 'rgba(255,255,255,0.85)';
          context.fillRect(0, 0, 800, 600);
        }
      } catch {} // a frame the camera wasn't ready for is just skipped
    };
    draw();
    const stream = canvas.captureStream(24);
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 2500000 });
    const parts = [];
    recorder.ondataavailable = (event) => event.data.size && parts.push(event.data);
    recorder.start(1000);
    const timer = setInterval(draw, 1000 / 24);
    return (keep) => {
      clearInterval(timer);
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        if (!keep || !parts.length) return;
        video = new Blob(parts, { type });
        button.hidden = false;
      };
      recorder.stop();
    };
  } catch {
    return () => {};
  }
}
