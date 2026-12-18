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

export function setShotText(text) {
  const shotText = $('shotText');
  shotText.textContent = text;
  animateChange(shotText);
}

export function press(group, button) {
  group.querySelectorAll('button').forEach((item) => item.setAttribute('aria-pressed', item === button));
  // keep the chosen chip in view inside a sliding row
  if (button && group.classList.contains('cats')) group.scrollTo({ left: button.offsetLeft - (group.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' });
}

// digicam-style date stamp, e.g. '26 12 13
export function stampText() {
  const date = new Date();
  const part = (n) => String(n).padStart(2, '0');
  return `'${part(date.getFullYear() % 100)} ${part(date.getMonth() + 1)} ${part(date.getDate())}`;
}
