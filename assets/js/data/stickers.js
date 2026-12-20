// Stickers: hand-drawn SVG props plus emoji and text packs that are built the first time their tab opens.
const svg = (inner) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`
  );

const STICKERS = {
  glasses: { label: 'Sunglasses', x: 0.35, y: 0.3, w: 0.3, src: svg('<path d="M3 10h18"/><rect x="3.5" y="10" width="7" height="5" rx="2" fill="#111"/><rect x="13.5" y="10" width="7" height="5" rx="2" fill="#111"/>') },
  crown: { label: 'Crown', x: 0.38, y: 0.06, w: 0.24, src: svg('<path d="M4 18h16M4 18L3 8l5 4 4-7 4 7 5-4-1 10"/>') },
  heart: { label: 'Heart', x: 0.08, y: 0.1, w: 0.14, src: svg('<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>') },
  star: { label: 'Star', x: 0.78, y: 0.1, w: 0.14, src: svg('<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>') },
  bow: { label: 'Bow', x: 0.4, y: 0.04, w: 0.2, src: svg('<path d="M12 12L4 7v10zM12 12l8-5v10z"/><circle cx="12" cy="12" r="1.8" fill="#111"/>') },
  halo: { label: 'Halo', x: 0.36, y: 0.02, w: 0.28, src: svg('<ellipse cx="12" cy="12" rx="8" ry="3" fill="none" stroke="#f5c518" stroke-width="2.4"/>') },
  cat: { label: 'Cat ears', x: 0.3, y: 0.02, w: 0.4, src: svg('<path d="M4 15V4l5 4h6l5-4v11" fill="#111"/><path d="M6 12V8l2 1.6M18 12V8l-2 1.6"/>') },
  mustache: { label: 'Mustache', x: 0.38, y: 0.62, w: 0.24, src: svg('<path d="M12 11c-2-2-6-2-8 0 2 4 6 3 8 1 2 2 6 3 8-1-2-2-6-2-8 0z" fill="#111"/>') },
  flower: { label: 'Flower', x: 0.08, y: 0.6, w: 0.16, src: svg('<circle cx="12" cy="6" r="3.2"/><circle cx="18" cy="11" r="3.2"/><circle cx="16" cy="18" r="3.2"/><circle cx="8" cy="18" r="3.2"/><circle cx="6" cy="11" r="3.2"/><circle cx="12" cy="12" r="2.6" fill="#f5c518"/>') },
  bolt: { label: 'Lightning', x: 0.1, y: 0.35, w: 0.12, src: svg('<path d="M13 2L5 14h6l-1 8 8-12h-6z" fill="#f5c518"/>') },
  cloud: { label: 'Cloud', x: 0.62, y: 0.3, w: 0.2, src: svg('<path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 8.5 4.8 4.8 0 0 1 17 18z"/>') },
  smile: { label: 'Smile', x: 0.4, y: 0.7, w: 0.14, src: svg('<circle cx="12" cy="12" r="9" fill="#f5c518"/><path d="M8 14c1 2 7 2 8 0M9 9.5v.5M15 9.5v.5"/>') },
  sparkle: { label: 'Sparkle', x: 0.76, y: 0.6, w: 0.14, src: svg('<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>') },
};

for (const key in STICKERS) {
  STICKERS[key].cat = ['glasses', 'crown', 'bow', 'halo', 'cat', 'mustache'].includes(key) ? 'Props' : 'Doodle';
}

const wrap = (inner) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${inner}</svg>`);
const emojiSticker = (character) => wrap(`<text x="12" y="19" font-size="20" text-anchor="middle">${character}</text>`);
const textSticker = (text, fill) => {
  const wide = /[\u3040-\u30ff\uac00-\ud7af]/.test(text);
  const size = Math.min(9, 22 / (text.length * (wide ? 1 : 0.62)));
  return wrap(`<text x="12" y="${12 + size / 3}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${fill}" stroke="#111" stroke-width="1" paint-order="stroke" font-family="system-ui,sans-serif">${text}</text>`);
};
const escapeXml = (text) => text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// A white sign with big dark text, wrapped to short lines. shortcut: one sign at a time, max 40 characters.
export function setSign(text) {
  const lines = [];
  for (const word of text.trim().split(/\s+/)) {
    for (let rest = word; rest; rest = rest.slice(10)) {
      const last = lines.length - 1;
      if (last >= 0 && !rest.slice(10) && lines[last].length + 1 + rest.length <= 10) lines[last] += ' ' + rest;
      else lines.push(rest.slice(0, 10));
    }
  }
  const size = Math.min(7, 19 / (Math.max(...lines.map((line) => line.length)) * 0.62), 19 / (lines.length * 1.15));
  const height = lines.length * size * 1.15 + 3;
  const top = 12 - height / 2;
  const rows = lines.map((line, index) => `<text x="12" y="${top + 1.5 + size * (index * 1.15 + 0.85)}" font-size="${size}" font-weight="800" text-anchor="middle" fill="#111" font-family="system-ui,sans-serif">${escapeXml(line)}</text>`);
  STICKERS.sign = {
    ...(STICKERS.sign ?? { x: 0.3, y: 0.38, w: 0.4, cat: 'Sign' }),
    label: 'Sign: ' + text.trim(),
    raw: true,
    src: wrap(`<rect x="1" y="${top}" width="22" height="${height}" rx="2" fill="#fff" stroke="#111" stroke-width="1"/>${rows.join('')}`),
  };
}

const stickerSpots = [[0.05, 0.05], [0.79, 0.05], [0.05, 0.72], [0.79, 0.72], [0.42, 0.03], [0.42, 0.8]];

function addStickerPack(category, emojis, texts = []) {
  const items = [
    ...emojis.split(',').map((item) => [item.slice(item.indexOf(' ') + 1), emojiSticker(item.slice(0, item.indexOf(' '))), 0.16]),
    ...texts.map(([label, text, fill]) => [label, textSticker(text, fill), 0.24]),
  ];
  items.forEach(([label, src, width], index) => {
    const [x, y] = stickerSpots[index % stickerSpots.length];
    STICKERS[category + index] = { label, cat: category, x: Math.min(x, 1 - width), y, w: width, raw: true, src };
  });
}

const STICKER_PACKS = {
  Y2K: ['🦋 Butterfly,💿 CD,📟 Pager,🪩 Disco ball,🌈 Rainbow,💖 Sparkling heart,✨ Sparkles,🫧 Bubbles,🎀 Ribbon,💋 Kiss,👛 Purse,🧚 Fairy', [['Y2K text', 'y2k', '#ff7ac8'], ['Luv u', 'luv u', '#7ad7ff']]],
  Emo: ['💀 Skull,🖤 Black heart,🕷️ Spider,🦇 Bat,⛓️ Chain,🥀 Wilted rose,🎸 Guitar,🎧 Headphones,🕸️ Web,☠️ Crossbones', [['XD', 'XD', '#39ff14'], [':3', ':3', '#ff2d95'], ['Rawr', 'rawr', '#ff2d95'], ['xoxo', 'xoxo', '#39ff14']]],
  Cute: ['🍓 Strawberry,🐰 Bunny,🐻 Bear,🧸 Teddy,🍒 Cherries,🌸 Blossom,☁️ Cloud,🍰 Cake,🐱 Cat,🐣 Chick,🍑 Peach,🍭 Lollipop', [['uwu', 'uwu', '#ffc2e0'], ['Heart text', '&lt;3', '#ff7ac8']]],
  Korean: ['🫰 Finger heart,✌️ Peace,🫶 Heart hands,💌 Love letter,🧋 Bubble tea,📷 Camera,🎤 Mic,🌙 Moon,🍜 Noodles,🍢 Rice cake skewer', [['Saranghae', '사랑해', '#ffc2e0'], ['Fighting', '화이팅', '#fff1b8'], ['Four cuts', '네컷', '#bfe3f5']]],
  Japan: ['🌸 Sakura,⛩️ Torii gate,🍙 Onigiri,🍥 Fish cake,🎏 Koinobori,🎐 Wind chime,🗻 Mount Fuji,🍵 Matcha,🍡 Dango,🦊 Fox', [['Kawaii', 'かわいい', '#ffc2e0'], ['Peace', 'ピース', '#fff1b8']]],
  Web: ['💾 Floppy disk,📠 Fax,🖥️ Computer,📀 DVD,🕹️ Joystick,🎮 Game pad,📞 Phone,💽 Minidisc,🔊 Speaker,⌨️ Keyboard,🖱️ Mouse,🌐 Globe', [['LOL', 'lol', '#7ad7ff'], ['BRB', 'brb', '#ffc2e0'], ['OMG', 'omg', '#fff1b8'], ['BFF', 'bff', '#ff7ac8']]],
  Indie: ['🌵 Cactus,🔺 Triangle,🏔️ Mountain,🌿 Leaf,☮️ Peace,🌙 Moon,☕ Coffee,📻 Radio,🛹 Skateboard,🎞️ Film,🌻 Sunflower,🪐 Planet', [['YOLO', 'yolo', '#fff1b8'], ['TBT', '#tbt', '#bfe3f5'], ['Selfie', 'selfie', '#ffc2e0']]],
  Vapor: ['🌴 Palm tree,🗿 Moai,🌅 Sunset,📺 TV,🐬 Dolphin,🪐 Saturn,💧 Droplet,🌊 Wave,🔮 Crystal ball,🧊 Ice,👾 Alien game,🏛️ Statue hall', [['Dream', 'ドリーム', '#ff7ac8'], ['Vapor', 'vapor', '#7ad7ff']]],
  Cottage: ['🍄 Mushroom,🐝 Bee,🧺 Basket,📚 Books,🕯️ Candle,🪶 Feather,🗝️ Key,🍯 Honey,🫖 Teapot,🐇 Rabbit,🦉 Owl,🕰️ Clock', [['Cozy', 'cozy', '#d6efc7'], ['Read', 'read', '#fff1b8']]],
  Coquette: ['🩰 Ballet shoes,🕊️ Dove,🦢 Swan,🤍 White heart,🩷 Pink heart,🧁 Cupcake,🌷 Tulip,🪞 Mirror,🥂 Champagne,💐 Bouquet,🎠 Carousel,🍬 Candy', [['Bow', 'bow', '#ffc2e0'], ['Darling', 'darling', '#ffffff']]],
  Neon: ['🌃 Night city,🌆 City dusk,🚘 Car,🎹 Synth,🕶️ Shades,⚡ Bolt,🔥 Fire,💎 Gem,🎱 Eight ball,🍸 Cocktail,🚀 Rocket,🛸 UFO', [['Neon', 'neon', '#39ff14'], ['Night', 'night', '#7ad7ff']]],
  Party: ['🎉 Party popper,🎈 Balloon,🎂 Birthday cake,🎁 Gift,🥳 Party face,🪅 Pinata,🍾 Bottle,🎊 Confetti,🎆 Fireworks,🕺 Dancer,💃 Dancer,📸 Camera flash', [['Party', 'party', '#ff7ac8'], ['Cheers', 'cheers', '#fff1b8'], ['Happy birthday', 'hbd', '#bfe3f5']]],
  Season: ['🎄 Christmas tree,☃️ Snowman,❄️ Snowflake,🎅 Santa,🎃 Pumpkin,🍂 Leaves,☀️ Sun,🏖️ Beach,🌸 Spring,🧣 Scarf,🦃 Turkey,🧧 Red envelope', [['Winter', 'winter', '#bfe3f5'], ['Summer', 'summer', '#fff1b8']]],
  Thai: ['🐘 Elephant,🛺 Tuk tuk,🥭 Mango,🪷 Lotus,🙏 Wai,🏝️ Island,🌶️ Chili,🥥 Coconut,🛕 Temple,🧋 Thai tea,🍍 Pineapple,🐟 Fish', [['Hello', 'สวัสดี', '#ffc2e0'], ['Fighting', 'สู้ๆ', '#fff1b8'], ['Cute', 'น่ารัก', '#bfe3f5']]],
  Unicorn: ['🦄 Unicorn,🧜‍♀️ Mermaid,🐚 Shell,🍩 Donut,🍦 Soft serve,🍧 Shaved ice,🪄 Magic wand,🍨 Ice cream', [['Unicorn', 'unicorn', '#e3d0f7'], ['Magic', 'magic', '#ffc2e0'], ['Slime', 'slime', '#d6efc7']]],
  Tropical: ['🦩 Flamingo,🍍 Pineapple,🥑 Avocado,🍉 Watermelon,🦙 Llama,🌺 Hibiscus,🍹 Tropical drink,🦜 Parrot,🍋 Lemon,🐠 Fish,🌞 Sun face', [['Aloha', 'aloha', '#fff1b8'], ['Vibes', 'vibes', '#ff7ac8']]],
  Lens: ['🐶 Puppy,🦌 Deer,🌼 Daisy,🐼 Panda,🐯 Tiger,🦁 Lion,🐵 Monkey,🐷 Piglet,🐨 Koala,🐮 Cow,🌹 Rose,👼 Angel,👻 Ghost', []],
  Meme: ['💯 One hundred,😂 Tears of joy,👌 OK hand,💅 Nail polish,😎 Cool face,🤷 Shrug,🤡 Clown,🌭 Hot dog,🍕 Pizza,😭 Crying,🙌 Raised hands,👀 Eyes', [['WCW', 'WCW', '#fff1b8'], ['TFW', 'tfw', '#7ad7ff'], ['OFC', 'ofc', '#ffc2e0'], ['GOAT', 'goat', '#d6efc7'], ['Lit', 'lit', '#ff7ac8'], ['Mood', 'mood', '#e3d0f7'], ['Slay', 'slay', '#ff2d95']]],
  Hype: ['👟 Sneakers,🧢 Cap,🧥 Jacket,⌚ Watch,💰 Money bag,🏀 Basketball,🕶️ Dark shades', [['Drip', 'drip', '#7ad7ff'], ['Flex', 'flex', '#fff1b8'], ['Hype', 'hype', '#39ff14']]],
};
const loadedStickerCategories = new Set(['Props', 'Doodle']);
export const STICKER_CATEGORIES = ['Props', 'Doodle', ...Object.keys(STICKER_PACKS)];

export function getStickersInCategory(category) {
  const pack = STICKER_PACKS[category];
  if (pack && !loadedStickerCategories.has(category)) {
    addStickerPack(category, ...pack);
    loadedStickerCategories.add(category);
  }
  return Object.entries(STICKERS).filter(([, sticker]) => sticker.cat === category);
}

export function getSticker(id) {
  return STICKERS[id];
}
