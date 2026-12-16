export const $ = (id) => document.getElementById(id);

export const state = {
  filter: 'normal',
  stickers: new Set(),
  timer: 3,
  color: '#111111',
  layout: 'vertical',
  count: 4,
  frame: 'plain',
  effects: new Set(),
  shots: [],
  busy: false,
};

export const session = {
  stream: null,
  cameraFacing: 'user',
  switchingCamera: false,
  mediaCalls: new Set(),
  peer: null,
  conn: null,
  stickerImages: {},
  selectedSticker: null,
  drag: null,
};

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function animateChange(element) {
  element.classList.remove('changed');
  void element.offsetWidth;
  element.classList.add('changed');
}

export function say(id, text) {
  const element = $(id);
  element.textContent = text;
  animateChange(element);
}

export const setShotText = (text) => say('shotText', text);

export function button(className, text, onclick) {
  const element = document.createElement('button');
  Object.assign(element, { type: 'button', className, textContent: text, onclick });
  return element;
}

// Loads a script once; a failed load can be retried.
const scripts = {};
export const loadScript = (src) =>
  (scripts[src] ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = () => {
      delete scripts[src];
      reject(new Error('Failed to load ' + src));
    };
    document.head.append(script);
  }));

export function press(group, button) {
  group.querySelectorAll('button').forEach((item) => item.setAttribute('aria-pressed', item === button));
}

// digicam-style date stamp, e.g. '26 12 13
export function stampText() {
  const date = new Date();
  const part = (n) => String(n).padStart(2, '0');
  return `'${part(date.getFullYear() % 100)} ${part(date.getMonth() + 1)} ${part(date.getDate())}`;
}
