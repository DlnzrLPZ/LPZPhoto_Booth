import { FONTS } from '../data/strip.js';
import { FILTERS } from '../data/filters.js';
import { getSticker, getStickersInCategory, STICKER_CATEGORIES } from '../data/stickers.js';
import { EMOJI_FRAMES, STRIP_COLORS, inkFor } from '../data/strip.js';
import { STICKER_SLOTS, THEMES } from '../data/themes.js';
import { $, animateChange, press, session, state, stampText } from '../core/state.js';
import { setPhotoCount, setSpare } from './photos.js';
import { initializeBackdrop } from './backdrop.js';

const pick = (items) => items[Math.floor(Math.random() * items.length)];
const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);

function createCategoryTabs(box, host) {
  const categories = [...new Set([...host.children].map((button) => button.dataset.cat))];
  const show = (category) => {
    host.dataset.active = category;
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
  return show;
}

function initializeFilters() {
  const video = $('video');
  const remote = $('remote');
  const filters = $('filters');
  const buttons = [];

  for (const [id, [name, effect, category]] of Object.entries(FILTERS)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tb';
    button.dataset.id = id;
    button.dataset.cat = category;
    button.dataset.name = `${name} ${category}`.toLowerCase();
    buttons.push(button);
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
  const show = createCategoryTabs($('filterCats'), filters);
  return {
    search(query) {
      if (!query) return show(filters.dataset.active), 0;
      press($('filterCats'), null);
      let found = 0;
      for (const button of buttons) found += (button.hidden = !button.dataset.name.includes(query)) ? 0 : 1;
      return found;
    },
    // Picks a random filter from the given ids.
    surprise(ids) {
      const button = pick(buttons.filter((button) => ids.includes(button.dataset.id)));
      button.click();
      show(button.dataset.cat);
    },
  };
}

function initializeStickers() {
  const host = $('stickerBtns');
  const categoryBox = $('stickerCats');
  const stickerLayer = $('stickers');
  const sizeInput = $('size');
  const categoryButtons = new Map();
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
    const button = document.createElement('button');
    button.type = 'button';
    button.className = sticker.raw ? 'ib emo' : 'ib';
    button.dataset.id = id;
    button.dataset.cat = sticker.cat;
    button.dataset.name = `${sticker.label} ${sticker.cat}`.toLowerCase();
    button.setAttribute('aria-label', sticker.label + ' sticker');
    button.setAttribute('aria-pressed', 'false');
    button.innerHTML = `<img src="${sticker.src}" alt="">`;
    button.onclick = () => {
      const enabled = !state.stickers.has(id);
      const image = session.stickerImages[id] || createStickerImage(id);
      enabled ? state.stickers.add(id) : state.stickers.delete(id);
      image.hidden = !enabled;
      button.setAttribute('aria-pressed', enabled);
      if (enabled) select(id);
      else if (session.selectedSticker === id) select(null);
    };
    return button;
  }

  function renderCategory(category) {
    if (renderedCategories.has(category)) return;
    for (const [id, sticker] of getStickersInCategory(category)) {
      host.append(createStickerButton(id, sticker));
    }
    renderedCategories.add(category);
  }

  function showCategory(category) {
    renderCategory(category);
    host.dataset.active = category;
    host.querySelectorAll('button[data-cat]').forEach((button) => (button.hidden = button.dataset.cat !== category));
    press(categoryBox, categoryButtons.get(category));
  }

  for (const category of STICKER_CATEGORIES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip';
    button.dataset.c = category;
    button.textContent = category;
    button.onclick = () => showCategory(category);
    categoryBox.append(button);
    categoryButtons.set(category, button);
  }
  showCategory(STICKER_CATEGORIES[0]);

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
    // 2-4 emoji and one word sticker from the theme, each in its own spot around the edge,
    // plus sometimes one of the theme's face props (glasses, crown...) on the face.
    surprise(theme) {
      clear();
      const buttonsFor = (packs) =>
        Object.entries(packs).flatMap(([category, labels]) => {
          renderCategory(category);
          return [...host.querySelectorAll(`button[data-cat="${category}"]`)].filter((button) =>
            labels.includes(button.getAttribute('aria-label').replace(/ sticker$/, ''))
          );
        });
      const emoji = shuffle(buttonsFor(theme.stickers)).slice(0, 2 + Math.floor(Math.random() * 3));
      const word = pick(buttonsFor(theme.words));
      const slots = shuffle(STICKER_SLOTS);
      for (const button of [...emoji, word]) {
        button.click();
        move(button.dataset.id, ...slots.pop());
      }
      if (Math.random() < 0.6) pick(buttonsFor({ Props: theme.props, Doodle: theme.props })).click();
      select(null);
      showCategory(emoji[0].dataset.cat);
    },
  };
}

function initializeTabs() {
  const tabs = $('tabs');
  const show = (name) => {
    tabs.dataset.active = name;
    press(tabs, tabs.querySelector(`[data-tab="${name}"]`));
    document.querySelectorAll('[data-panel]').forEach((panel) => (panel.hidden = panel.dataset.panel !== name));
  };
  tabs.onclick = (event) => {
    const button = event.target.closest('[data-tab]');
    if (button) show(button.dataset.tab);
  };
  show('filters');
  return show;
}

function initializeQuickTools(filters, stickers, showTab) {
  const search = $('search');
  search.oninput = () => {
    const query = search.value.trim().toLowerCase();
    const foundFilters = filters.search(query);
    const foundStickers = stickers.search(query);
    $('searchMsg').textContent = query ? `${foundFilters} filters, ${foundStickers} stickers` : '';
    // search results wrap so you can see them all; the normal view is one scrolling row
    for (const id of ['filters', 'stickerBtns']) $(id).classList.toggle('found', Boolean(query));
    // jump to the tab that has results, unless you are on Effects
    const tab = $('tabs').dataset.active;
    if (query && tab === 'filters' && !foundFilters && foundStickers) showTab('stickers');
    if (query && tab === 'stickers' && !foundStickers && foundFilters) showTab('filters');
  };
  const quick = document.querySelector('.quick');
  $('searchToggle').onclick = (event) => {
    const open = quick.classList.toggle('open');
    event.currentTarget.setAttribute('aria-expanded', open);
    if (open) return search.focus();
    search.value = '';
    search.oninput();
  };
  $('clearStickers').onclick = stickers.clear;
  let lastTheme;
  $('surprise').onclick = () => {
    search.value = '';
    search.oninput();
    // never the same theme twice in a row
    const theme = pick(THEMES.filter((item) => item !== lastTheme));
    lastTheme = theme;
    filters.surprise(theme.filters);
    stickers.surprise(theme);
    // effects, strip color and frame are set by clicking their own buttons, so everything updates as usual
    for (const effect of ['grain', 'vignette', 'stamp']) {
      const button = $('effects').querySelector(`[data-fx="${effect}"]`);
      if (state.effects.has(effect) !== theme.effects.includes(effect)) button.click();
    }
    const [color, frame] = pick(theme.looks);
    [...$('swatches').children].find((button) => button.style.getPropertyValue('--c').trim() === color)?.click();
    $('frame-picker').querySelector(`[data-frame="${frame}"]`)?.click();
    $('filterText').textContent += ' \u00b7 ' + theme.name;
  };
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
    button.className = STRIP_COLORS.indexOf(hex) < 5 ? 'swatch' : 'swatch extra';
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
  $('moreColors').onclick = (event) => {
    const open = $('colors').classList.toggle('open');
    event.currentTarget.textContent = open ? 'Fewer' : 'More';
    event.currentTarget.setAttribute('aria-expanded', open);
  };
  $('custom').oninput = (event) => {
    setColor(event.target.value);
    press(swatches, null);
  };
  setColor(state.color);
  $('caption').oninput = (event) => ($('cap').textContent = event.target.value);
  // the default caption always carries the current year
  $('caption').value = `LPZ's Booth ${new Date().getFullYear()}`;
  $('cap').textContent = $('caption').value;

  const root = document.documentElement;
  let themeTransitionTimeout;
  const showTheme = () => {
    const theme = root.dataset.theme === 'dark' ? 'dark' : 'light';
    $('theme').textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
    $('favicon').href = `assets/images/brand/favicon-${theme}.png`;
  };
  window.addEventListener('themechange', showTheme);
  $('theme').onclick = () => {
    root.dataset.themeTransitioning = 'true';
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    showTheme();
    clearTimeout(themeTransitionTimeout);
    themeTransitionTimeout = setTimeout(() => {
      delete root.dataset.themeTransitioning;
    }, 560);
  };
  showTheme();

  $('frame-picker').addEventListener('click', (event) => {
    const button = event.target.closest('[data-frame]');
    if (!button) return;
    state.frame = button.dataset.frame;
    const emoji = EMOJI_FRAMES[state.frame];
    const strip = $('strip');
    strip.classList.toggle('film', state.frame === 'film' || Boolean(emoji));
    strip.classList.toggle('emoji', Boolean(emoji));
    strip.classList.toggle('round', state.frame === 'round');
    if (emoji) strip.style.setProperty('--deco', '"' + Array(40).fill(emoji).join('\\A') + '"');
    press($('frame-picker'), button);
  });

  $('count-picker').addEventListener('click', (event) => {
    const button = event.target.closest('[data-count]');
    if (button && setPhotoCount(button.dataset.count)) press($('count-picker'), button);
  });

  $('spare-picker').addEventListener('click', (event) => {
    const button = event.target.closest('[data-spare]');
    if (button) setSpare(button.dataset.spare);
  });

  const strip = $('strip');
  $('layout-picker').addEventListener('click', (event) => {
    const button = event.target.closest('[data-layout]');
    if (!button) return;
    state.layout = button.dataset.layout;
    strip.classList.toggle('collage', state.layout === 'collage');
    strip.classList.toggle('horizontal', state.layout === 'horizontal');
    $('layout-picker').querySelectorAll('[data-layout]').forEach((item) =>
      item.setAttribute('aria-pressed', item === button)
    );
  });
}

function initializeEffects() {
  initializeBackdrop();
  const stage = $('stage');
  $('fxDate').textContent = stampText();
  state.effects.add('sound').add('poses').add('clip');
  $('font-picker').onclick = (event) => {
    const button = event.target.closest('[data-font]');
    if (!button) return;
    state.font = button.dataset.font;
    press($('font-picker'), button);
    const [weight, size, family] = FONTS[state.font];
    $('cap').style.font = `${weight} ${Math.round(size * 0.47)}px ${family}`;
    document.fonts.load(`${weight} ${size}px ${family}`); // ready before the strip is drawn
  };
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

export function initializeControls({ onStartCamera, onModeChange = () => {} }) {
  const filters = initializeFilters();
  const stickers = initializeStickers();
  initializeQuickTools(filters, stickers, initializeTabs());
  initializeEffects();
  initializeAppearanceControls();
  $('retry').onclick = onStartCamera;
  return { setMode: initializeModeControls(onModeChange) };
}
