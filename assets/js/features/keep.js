import { EMOJI_FRAMES, FONTS, PHOTO_COUNTS } from '../data/strip.js';
import { $, state } from '../core/state.js';

// Last strip lives in sessionStorage: survives refresh, gone when the tab closes.
const KEY = 'lpz-strip';
const LAYOUTS = ['vertical', 'collage', 'horizontal'];
const FRAMES = ['plain', 'film', 'round', ...Object.keys(EMOJI_FRAMES)];
const cache = new WeakMap();

function jpeg(canvas) {
  if (!cache.has(canvas)) cache.set(canvas, canvas.toDataURL('image/jpeg', 0.8));
  return cache.get(canvas);
}

export function keepStrip() {
  try {
    if (!state.shots.some(Boolean)) return;
    sessionStorage.setItem(KEY, JSON.stringify({
      shots: state.shots.map((shot) => (shot ? jpeg(shot) : null)),
      count: state.count,
      layout: state.layout,
      frame: state.frame,
      font: state.font,
      color: state.color,
      caption: $('caption').value,
    }));
  } catch {
    forgetStrip(); // storage full: better no restore than an older strip
  }
}

export function forgetStrip() {
  try { sessionStorage.removeItem(KEY); } catch {}
}

export function readStrip() {
  try {
    const data = JSON.parse(sessionStorage.getItem(KEY));
    const shots = Array.isArray(data?.shots) ? data.shots : [];
    const valid = PHOTO_COUNTS.includes(data?.count) && shots.length === data.count
      && shots.every((url) => url === null || (typeof url === 'string' && url.startsWith('data:image/jpeg;base64,')))
      && shots.some(Boolean);
    return valid ? data : null;
  } catch { return null; }
}

// Put a saved strip back by pressing the same buttons a person would.
export async function restoreStrip(data) {
  const press = (selector) => document.querySelector(selector)?.click();
  press(`#count-picker [data-count="${data.count}"]`);
  if (LAYOUTS.includes(data.layout)) press(`#layout-picker [data-layout="${data.layout}"]`);
  if (Object.hasOwn(FONTS, data.font)) press(`#font-picker [data-font="${data.font}"]`);
  if (FRAMES.includes(data.frame)) press(`#frame-picker [data-frame="${data.frame}"]`);
  if (/^#[0-9a-f]{6}$/i.test(data.color)) {
    const swatch = [...document.querySelectorAll('#swatches .swatch')]
      .find((item) => item.style.getPropertyValue('--c').toLowerCase() === data.color.toLowerCase());
    if (swatch) swatch.click();
    else {
      $('custom').value = data.color;
      $('custom').dispatchEvent(new Event('input'));
    }
  }
  $('caption').value = String(data.caption ?? '').slice(0, 40);
  $('caption').dispatchEvent(new Event('input'));
  const shots = [];
  for (const url of data.shots) {
    if (!url) { shots.push(undefined); continue; }
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d').drawImage(image, 0, 0);
    cache.set(canvas, url);
    shots.push(canvas);
  }
  return shots;
}
