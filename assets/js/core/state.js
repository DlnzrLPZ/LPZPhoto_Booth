export const $ = (id) => document.getElementById(id);

export const state = {
  filter: 'normal',
  stickers: new Set(),
  timer: 3,
  color: '#111111',
  layout: 'vertical',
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
}
