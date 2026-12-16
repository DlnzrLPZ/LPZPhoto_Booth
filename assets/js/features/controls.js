import { FILTERS } from '../data/filters.js';
import { getSticker, getStickersInCategory, STICKER_CATEGORIES } from '../data/stickers.js';
import { STRIP_COLORS, inkFor } from '../data/strip.js';
import { $, button, press, say, session, state, stampText } from '../core/state.js';
import { setPhotoCount } from './photos.js';

// Category chips in `box`; `onShow(category)` shows that category's items. Returns show(category).
function createCategoryTabs(box, categories, onShow) {
  const chips = new Map(categories.map((category) => [category, button('chip', category, () => show(category))]));
  const show = (category) => {
    onShow(category);
    press(box, chips.get(category));
  };
  box.append(...chips.values());
  show(categories[0]);
  return show;
}

const showOnly = (host, category) => {
  host.dataset.active = category;
  host.querySelectorAll('[data-cat]').forEach((item) => (item.hidden = item.dataset.cat !== category));
};

function initializeFilters() {
  const video = $('video');
  const remote = $('remote');
  const filters = $('filters');
  const buttons = [];

  for (const [id, [name, effect, category]] of Object.entries(FILTERS)) {
    const filterButton = button('tb', name, () => {
      state.filter = id;
      press(filters, filterButton);
      video.style.filter = remote.style.filter = effect;
      say('filterText', 'Filter: ' + name);
    });
    filterButton.dataset.cat = category;
    filterButton.dataset.name = `${name} ${category}`.toLowerCase();
    filterButton.setAttribute('aria-pressed', id === state.filter);
    buttons.push(filterButton);
    filters.append(filterButton);
  }
  const show = createCategoryTabs($('filterCats'), [...new Set(buttons.map((item) => item.dataset.cat))], (category) =>
    showOnly(filters, category)
  );
  return {
    search(query) {
      if (!query) return show(filters.dataset.active), 0;
      press($('filterCats'), null);
      let found = 0;
      for (const item of buttons) found += (item.hidden = !item.dataset.name.includes(query)) ? 0 : 1;
      return found;
    },
    surprise() {
      const item = buttons[Math.floor(Math.random() * buttons.length)];
      item.click();
      show(item.dataset.cat);
    },
  };
}

function initializeStickers() {
  const host = $('stickerBtns');
  const categoryBox = $('stickerCats');
  const stickerLayer = $('stickers');
  const sizeInput = $('size');
  const renderedCategories = new Set();

  function place(id) {
    const sticker = getSticker(id);
    const image = session.stickerImages[id];
    image.style.cssText = `left:${sticker.x * 100}%;top:${sticker.y * 100}%;width:${sticker.w * 100}%`;
  }

  function move(id, x, y) {
    const sticker = getSticker(id);
    const bounds = stickerLayer.getBoundingClientRect();
    sticker.x = Math.min(Math.max(x, 0), 1 - sticker.w);
    sticker.y = Math.min(Math.max(y, 0), 1 - (sticker.w * bounds.width) / bounds.height);
    place(id);
  }

  function select(id) {
    session.selectedSticker = id;
    for (const [key, image] of Object.entries(session.stickerImages)) {
      image.classList.toggle('sel', key === id);
    }
    sizeInput.disabled = !id;
    if (id) sizeInput.value = Math.round(getSticker(id).w * 100);
  }

  sizeInput.oninput = () => {
    const id = session.selectedSticker;
    const sticker = getSticker(id);
    sticker.w = sizeInput.value / 100;
    move(id, sticker.x, sticker.y);
  };

  function createStickerImage(id) {
    const sticker = getSticker(id);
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
    return image;
  }

  function createStickerButton(id, sticker) {
    const stickerButton = button(sticker.raw ? 'ib emo' : 'ib', '', () => {
      const enabled = !state.stickers.has(id);
      const image = session.stickerImages[id] || createStickerImage(id);
      enabled ? state.stickers.add(id) : state.stickers.delete(id);
      image.hidden = !enabled;
      stickerButton.setAttribute('aria-pressed', enabled);
      if (enabled) select(id);
      else if (session.selectedSticker === id) select(null);
    });
    stickerButton.dataset.id = id;
    stickerButton.dataset.cat = sticker.cat;
    stickerButton.dataset.name = `${sticker.label} ${sticker.cat}`.toLowerCase();
    stickerButton.setAttribute('aria-label', sticker.label + ' sticker');
    stickerButton.setAttribute('aria-pressed', 'false');
    stickerButton.innerHTML = `<img src="${sticker.src}" alt="">`;
    return stickerButton;
  }

  function renderCategory(category) {
    if (renderedCategories.has(category)) return;
    for (const [id, sticker] of getStickersInCategory(category)) {
      host.append(createStickerButton(id, sticker));
    }
    renderedCategories.add(category);
  }

  const showCategory = createCategoryTabs(categoryBox, STICKER_CATEGORIES, (category) => {
    renderCategory(category);
    showOnly(host, category);
  });

  // Random size and spot anywhere on the photo, not the sticker's default corner.
  function scatter(id) {
    const sticker = getSticker(id);
    const bounds = stickerLayer.getBoundingClientRect();
    sticker.w = 0.12 + Math.random() * 0.14;
    const height = bounds.height ? (sticker.w * bounds.width) / bounds.height : sticker.w;
    move(id, Math.random() * (1 - sticker.w), Math.random() * (1 - height));
  }

  function clear() {
    for (const id of state.stickers) session.stickerImages[id].hidden = true;
    state.stickers.clear();
    host.querySelectorAll('button[aria-pressed="true"]').forEach((button) => button.setAttribute('aria-pressed', 'false'));
    select(null);
  }

  return {
    clear,
    search(query) {
      if (!query) return showCategory(host.dataset.active), 0;
      STICKER_CATEGORIES.forEach(renderCategory);
      press(categoryBox, null);
      let found = 0;
      host.querySelectorAll('button[data-cat]').forEach((button) => {
        const match = button.dataset.name.includes(query);
        button.hidden = !match;
        found += match ? 1 : 0;
      });
      return found;
    },
    surprise() {
      clear();
      const pick = (items) => items[Math.floor(Math.random() * items.length)];
      const picked = new Set();
      const total = 3 + Math.floor(Math.random() * 3);
      while (picked.size < total) {
        const category = pick(STICKER_CATEGORIES);
        renderCategory(category);
        picked.add(pick([...host.querySelectorAll(`button[data-cat="${category}"]`)]));
      }
      for (const button of picked) {
        button.click();
        scatter(button.dataset.id);
      }
      showCategory([...picked].pop().dataset.cat);
    },
  };
}

function initializeQuickTools(filters, stickers) {
  const search = $('search');
  search.oninput = () => {
    const query = search.value.trim().toLowerCase();
    const foundFilters = filters.search(query);
    const foundStickers = stickers.search(query);
    $('searchMsg').textContent = query ? `${foundFilters} filters, ${foundStickers} stickers` : '';
  };
  $('clearStickers').onclick = stickers.clear;
  $('surprise').onclick = () => {
    search.value = '';
    search.oninput();
    filters.surprise();
    stickers.surprise();
  };
}

// Click a [data-<key>] button in #id: apply(value), then mark it pressed unless apply returns false.
function picker(id, key, apply) {
  const box = $(id);
  box.onclick = (event) => {
    const item = event.target.closest(`[data-${key}]`);
    if (item && apply(item.dataset[key]) !== false) press(box, item);
  };
}

function initializeAppearanceControls() {
  const strip = $('strip');
  picker('timers', 'timer', (value) => (state.timer = Number(value)));

  function setColor(hex) {
    state.color = hex;
    strip.style.setProperty('--bg', hex);
    strip.style.setProperty('--fg', inkFor(hex));
  }

  const swatches = $('swatches');
  for (const hex of STRIP_COLORS) {
    const swatch = button('swatch', '', () => {
      setColor(hex);
      press(swatches, swatch);
      $('custom').value = hex;
    });
    swatch.style.setProperty('--c', hex);
    swatch.setAttribute('aria-label', 'Strip color ' + hex);
    swatch.setAttribute('aria-pressed', hex === state.color);
    swatches.append(swatch);
  }
  $('custom').oninput = (event) => {
    setColor(event.target.value);
    press(swatches, null);
  };
  setColor(state.color);
  $('caption').oninput = (event) => ($('cap').textContent = event.target.value);

  // theme-init.js owns the theme, the favicon and the fade; this only labels the button.
  const root = document.documentElement;
  const showTheme = () => ($('theme').textContent = root.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode');
  window.addEventListener('themechange', showTheme);
  $('theme').onclick = () => window.setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
  showTheme();

  picker('frame-picker', 'frame', (value) => {
    state.frame = value;
    for (const frame of ['film', 'round']) strip.classList.toggle(frame, value === frame);
  });
  picker('count-picker', 'count', setPhotoCount);
  picker('layout-picker', 'layout', (value) => {
    state.layout = value;
    for (const layout of ['collage', 'horizontal']) strip.classList.toggle(layout, value === layout);
  });
}

function initializeEffects() {
  const stage = $('stage');
  $('fxDate').textContent = stampText();
  $('effects').onclick = (event) => {
    const button = event.target.closest('[data-fx]');
    if (!button) return;
    const effect = button.dataset.fx;
    const enabled = !state.effects.has(effect);
    enabled ? state.effects.add(effect) : state.effects.delete(effect);
    button.setAttribute('aria-pressed', enabled);
    stage.classList.toggle(effect, enabled);
  };
}

function initializeModeControls(onModeChange) {
  const modes = $('modes');
  function setMode(mode, notify = true) {
    const button = modes.querySelector(`[data-mode="${mode}"]`);
    if (!button) return;
    press(modes, button);
    $('room').hidden = mode !== 'online';
    if (notify) onModeChange(mode);
  }

  modes.onclick = (event) => {
    const button = event.target.closest('[data-mode]');
    if (button) setMode(button.dataset.mode);
  };
  return setMode;
}

export function initializeControls({ onSwitchCamera, onStartCamera, onModeChange = () => {} }) {
  const filters = initializeFilters();
  const stickers = initializeStickers();
  initializeQuickTools(filters, stickers);
  initializeEffects();
  initializeAppearanceControls();
  $('switchCamera').onclick = onSwitchCamera;
  $('retry').onclick = onStartCamera;
  return { setMode: initializeModeControls(onModeChange) };
}
