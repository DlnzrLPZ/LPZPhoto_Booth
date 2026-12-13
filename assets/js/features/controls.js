import { FILTERS, STICKERS, STRIP_COLORS, inkFor } from '../data/catalog.js';
import { $, animateChange, press, session, state } from '../core/state.js';

function createCategoryTabs(box, host) {
  const categories = [...new Set([...host.children].map((button) => button.dataset.cat))];
  const show = (category) => {
    host.querySelectorAll('[data-cat]').forEach((button) => (button.hidden = button.dataset.cat !== category));
    press(box, box.querySelector(`[data-c="${category}"]`));
  };

  for (const category of categories) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip';
    button.dataset.c = category;
    button.textContent = category;
    button.onclick = () => show(category);
    box.append(button);
  }
  show(categories[0]);
}

function initializeFilters() {
  const video = $('video');
  const remote = $('remote');
  const filters = $('filters');

  for (const [id, [name, effect, category]] of Object.entries(FILTERS)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tb';
    button.dataset.cat = category;
    button.textContent = name;
    button.setAttribute('aria-pressed', id === state.filter);
    button.onclick = () => {
      state.filter = id;
      press(filters, button);
      video.style.filter = remote.style.filter = effect;
      const filterText = $('filterText');
      filterText.textContent = 'Filter: ' + name;
      animateChange(filterText);
    };
    filters.append(button);
  }
  createCategoryTabs($('filterCats'), filters);
}

function initializeStickers() {
  const host = $('stickerBtns');
  const stickerLayer = $('stickers');
  const sizeInput = $('size');

  function place(id) {
    const sticker = STICKERS[id];
    const image = session.stickerImages[id];
    image.style.cssText = `left:${sticker.x * 100}%;top:${sticker.y * 100}%;width:${sticker.w * 100}%`;
  }

  function move(id, x, y) {
    const sticker = STICKERS[id];
    const bounds = stickerLayer.getBoundingClientRect();
    sticker.x = Math.min(Math.max(x, 0), 1 - sticker.w);
    sticker.y = Math.min(Math.max(y, 0), 1 - (sticker.w * bounds.width) / bounds.height);
    place(id);
  }

  function select(id) {
    session.selectedSticker = id;
    for (const key in session.stickerImages) {
      session.stickerImages[key].classList.toggle('sel', key === id);
    }
    sizeInput.disabled = !id;
    if (id) sizeInput.value = Math.round(STICKERS[id].w * 100);
  }

  sizeInput.oninput = () => {
    const id = session.selectedSticker;
    STICKERS[id].w = sizeInput.value / 100;
    move(id, STICKERS[id].x, STICKERS[id].y);
  };

  for (const [id, sticker] of Object.entries(STICKERS)) {
    const image = new Image();
    image.src = sticker.src;
    image.alt = sticker.label + ' sticker';
    image.hidden = true;
    image.tabIndex = 0;
    image.draggable = false;
    stickerLayer.append(image);
    session.stickerImages[id] = image;
    place(id);

    image.onpointerdown = (event) => {
      select(id);
      image.setPointerCapture(event.pointerId);
      const bounds = stickerLayer.getBoundingClientRect();
      session.drag = {
        dx: event.clientX - bounds.left - sticker.x * bounds.width,
        dy: event.clientY - bounds.top - sticker.y * bounds.height,
      };
    };
    image.onpointermove = (event) => {
      if (!session.drag || session.selectedSticker !== id) return;
      const bounds = stickerLayer.getBoundingClientRect();
      move(
        id,
        (event.clientX - bounds.left - session.drag.dx) / bounds.width,
        (event.clientY - bounds.top - session.drag.dy) / bounds.height
      );
    };
    image.onpointerup = image.onpointercancel = () => (session.drag = null);
    image.onfocus = () => select(id);
    image.onkeydown = (event) => {
      const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!direction) return;
      event.preventDefault();
      move(id, sticker.x + direction[0] * 0.02, sticker.y + direction[1] * 0.02);
    };

    const button = document.createElement('button');
    button.type = 'button';
    button.className = sticker.raw ? 'ib emo' : 'ib';
    button.dataset.cat = sticker.cat;
    button.setAttribute('aria-label', sticker.label + ' sticker');
    button.setAttribute('aria-pressed', 'false');
    button.innerHTML = `<img src="${sticker.src}" alt="">`;
    button.onclick = () => {
      const enabled = !state.stickers.has(id);
      enabled ? state.stickers.add(id) : state.stickers.delete(id);
      image.hidden = !enabled;
      button.setAttribute('aria-pressed', enabled);
      if (enabled) select(id);
      else if (session.selectedSticker === id) select(null);
    };
    host.append(button);
  }
  createCategoryTabs($('stickerCats'), host);
}

function initializeAppearanceControls() {
  $('timers').onclick = (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    state.timer = Number(button.dataset.timer);
    press($('timers'), button);
  };

  function setColor(hex) {
    state.color = hex;
    $('strip').style.setProperty('--bg', hex);
    $('strip').style.setProperty('--fg', inkFor(hex));
  }

  const swatches = $('swatches');
  for (const hex of STRIP_COLORS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.style.setProperty('--c', hex);
    button.setAttribute('aria-label', 'Strip color ' + hex);
    button.setAttribute('aria-pressed', hex === state.color);
    button.onclick = () => {
      setColor(hex);
      press(swatches, button);
      $('custom').value = hex;
    };
    swatches.append(button);
  }
  $('custom').oninput = (event) => {
    setColor(event.target.value);
    press(swatches, null);
  };
  setColor(state.color);
  $('caption').oninput = (event) => ($('cap').textContent = event.target.value);

  const root = document.documentElement;
  const showTheme = () => ($('theme').textContent = root.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode');
  $('theme').onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    showTheme();
  };
  showTheme();

  const strip = $('strip');
  $('layout-picker').addEventListener('click', (event) => {
    const button = event.target.closest('[data-layout]');
    if (!button) return;
    state.layout = button.dataset.layout;
    strip.classList.toggle('collage', state.layout === 'collage');
    $('layout-picker').querySelectorAll('[data-layout]').forEach((item) =>
      item.setAttribute('aria-pressed', item === button)
    );
  });
}

export function initializeControls({ onSwitchCamera, onStartCamera }) {
  initializeFilters();
  initializeStickers();
  initializeAppearanceControls();
  $('switchCamera').onclick = onSwitchCamera;
  $('retry').onclick = onStartCamera;
}
