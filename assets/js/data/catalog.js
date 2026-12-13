export const FILTERS = {
  normal: ['Normal', 'none', 'Classic'],
  bw: ['B&W', 'grayscale(1) contrast(1.1)', 'Classic'],
  sepia: ['Sepia', 'sepia(0.85) saturate(1.1)', 'Classic'],
  warm: ['Warm', 'sepia(0.3) saturate(1.5) hue-rotate(-10deg)', 'Classic'],
  cool: ['Cool', 'hue-rotate(40deg) saturate(0.9)', 'Classic'],
  vivid: ['Vivid', 'saturate(1.9) contrast(1.1)', 'Classic'],
  fade: ['Fade', 'contrast(0.8) brightness(1.15) saturate(0.7)', 'Classic'],
  noir: ['Noir', 'grayscale(1) contrast(1.6) brightness(0.85)', 'Classic'],
  digicam: ['Digicam', 'contrast(1.25) saturate(1.3) brightness(1.1)', 'Y2K'],
  ccd: ['CCD', 'saturate(1.5) contrast(1.15) hue-rotate(-8deg) brightness(1.05)', 'Y2K'],
  flash: ['Flash', 'brightness(1.35) contrast(1.2) saturate(0.9)', 'Y2K'],
  aqua: ['Aqua', 'hue-rotate(160deg) saturate(1.6) brightness(1.1) contrast(0.95)', 'Y2K'],
  bubblegum: ['Bubblegum', 'sepia(0.2) hue-rotate(300deg) saturate(2) brightness(1.1)', 'Y2K'],
  chrome: ['Chrome', 'grayscale(0.4) contrast(1.4) brightness(1.1) hue-rotate(185deg)', 'Y2K'],
  retro: ['Retro', 'sepia(0.5) hue-rotate(-20deg) saturate(1.6) contrast(0.9)', 'Y2K'],
  emo: ['Emo', 'grayscale(0.7) contrast(1.5) brightness(0.8)', 'Emo'],
  goth: ['Goth', 'grayscale(0.5) contrast(1.4) brightness(0.7) sepia(0.3) hue-rotate(250deg)', 'Emo'],
  neon: ['Neon', 'saturate(3) contrast(1.3) brightness(0.95) hue-rotate(-20deg)', 'Emo'],
  scene: ['Scene', 'saturate(2.5) hue-rotate(310deg) contrast(1.2)', 'Emo'],
  grunge: ['Grunge', 'sepia(0.3) contrast(1.5) saturate(0.6) brightness(0.85)', 'Emo'],
  dark: ['Dark', 'brightness(0.6) contrast(1.3)', 'Emo'],
  soft: ['Soft', 'brightness(1.12) contrast(0.88) saturate(1.2)', 'Cute'],
  peach: ['Peach', 'sepia(0.25) saturate(1.5) hue-rotate(-15deg) brightness(1.1) contrast(0.9)', 'Cute'],
  candy: ['Candy', 'saturate(1.8) brightness(1.1) contrast(0.9) hue-rotate(-10deg)', 'Cute'],
  milk: ['Milk', 'brightness(1.2) contrast(0.8) saturate(0.8) sepia(0.1)', 'Cute'],
  dream: ['Dream', 'brightness(1.1) contrast(0.9) saturate(1.3) blur(0.6px)', 'Cute'],
  rose: ['Rose', 'sepia(0.35) hue-rotate(300deg) saturate(1.6)', 'Cute'],
  lavender: ['Lavender', 'sepia(0.2) hue-rotate(250deg) saturate(1.4) brightness(1.1)', 'Cute'],
  clean: ['Clean', 'brightness(1.1) contrast(1.05) saturate(0.9)', 'Korean'],
  glow: ['Glow', 'brightness(1.18) contrast(0.92) saturate(1.1)', 'Korean'],
  cream: ['Cream', 'sepia(0.2) brightness(1.1) contrast(0.95) saturate(1.1)', 'Korean'],
  natural: ['Natural', 'saturate(1.05) contrast(1.03) brightness(1.05)', 'Korean'],
  monosoft: ['Mono soft', 'grayscale(1) brightness(1.1) contrast(0.9)', 'Korean'],
  cooltone: ['Cool tone', 'hue-rotate(15deg) saturate(0.9) brightness(1.08)', 'Korean'],
  purikura: ['Purikura', 'brightness(1.25) contrast(0.85) saturate(1.3)', 'Japan'],
  sakura: ['Sakura', 'sepia(0.3) hue-rotate(310deg) saturate(1.5) brightness(1.1)', 'Japan'],
  film: ['Film', 'sepia(0.25) contrast(1.1) saturate(1.2) hue-rotate(-8deg)', 'Japan'],
  showa: ['Showa', 'sepia(0.6) contrast(0.95) saturate(0.9)', 'Japan'],
  matcha: ['Matcha', 'sepia(0.3) hue-rotate(40deg) saturate(1.3)', 'Japan'],
  tokyo: ['Tokyo night', 'brightness(0.8) contrast(1.2) hue-rotate(190deg) saturate(1.3)', 'Japan'],
  pop: ['Pop', 'saturate(2.6) contrast(1.2)', 'Fun'],
  mint: ['Mint', 'hue-rotate(110deg) saturate(1.2) brightness(1.05)', 'Fun'],
  invert: ['Invert', 'invert(1) hue-rotate(180deg)', 'Fun'],
  portra: ['Portra-ish', 'sepia(0.2) saturate(1.15) contrast(0.95) brightness(1.08) hue-rotate(-5deg)', 'Film'],
  gold: ['Golden hour', 'sepia(0.4) saturate(1.5) brightness(1.1) hue-rotate(-12deg)', 'Film'],
  disposable: ['Disposable', 'contrast(1.3) saturate(1.2) brightness(1.1) sepia(0.15)', 'Film'],
  instant: ['Instant', 'sepia(0.25) contrast(0.9) brightness(1.12) saturate(1.1) hue-rotate(-6deg)', 'Film'],
  cross: ['Cross process', 'hue-rotate(30deg) saturate(1.8) contrast(1.2) sepia(0.2)', 'Film'],
  slide: ['Slide', 'saturate(1.6) contrast(1.25) brightness(0.95)', 'Film'],
  teal: ['Teal orange', 'hue-rotate(-12deg) saturate(1.4) contrast(1.15) sepia(0.15)', 'Film'],
  expired: ['Expired', 'sepia(0.35) saturate(0.8) contrast(0.85) hue-rotate(15deg) brightness(1.05)', 'Film'],
  sleaze: ['Indie sleaze', 'contrast(1.4) saturate(0.9) brightness(1.15) sepia(0.12)', 'Indie'],
  tumblr: ['Tumblr 2014', 'contrast(0.85) brightness(1.1) saturate(0.75) sepia(0.2)', 'Indie'],
  vsco: ['VSCO fade', 'contrast(0.88) brightness(1.1) saturate(0.85) hue-rotate(-5deg) sepia(0.1)', 'Indie'],
  softgrunge: ['Soft grunge', 'grayscale(0.4) contrast(1.15) brightness(0.95) sepia(0.2)', 'Indie'],
  hipster: ['Hipster', 'sepia(0.4) contrast(1.2) saturate(1.3) brightness(0.95)', 'Indie'],
  lomo: ['Lomo', 'contrast(1.4) saturate(1.5) brightness(0.9)', 'Indie'],
  xpro: ['X-pro', 'contrast(1.3) saturate(1.4) hue-rotate(-10deg) sepia(0.25)', 'Indie'],
  vapor: ['Vaporwave', 'hue-rotate(290deg) saturate(1.8) contrast(1.1) brightness(1.05)', 'Vapor'],
  frutiger: ['Frutiger', 'hue-rotate(155deg) saturate(1.4) brightness(1.15) contrast(0.95)', 'Vapor'],
  webcore: ['Webcore', 'hue-rotate(60deg) saturate(2) contrast(1.2)', 'Vapor'],
  synth: ['Synthwave', 'hue-rotate(260deg) saturate(2.2) contrast(1.25) brightness(0.9)', 'Vapor'],
  sunset: ['Sunset', 'sepia(0.5) hue-rotate(-30deg) saturate(2) brightness(1.05)', 'Vapor'],
  cyber: ['Cyber', 'hue-rotate(170deg) saturate(2.4) contrast(1.3) brightness(0.9)', 'Vapor'],
  cottage: ['Cottagecore', 'sepia(0.3) hue-rotate(30deg) saturate(1.1) brightness(1.08) contrast(0.92)', 'Cottage'],
  academia: ['Dark academia', 'sepia(0.5) contrast(1.2) brightness(0.8) saturate(0.8)', 'Cottage'],
  coquette: ['Coquette', 'brightness(1.15) contrast(0.88) saturate(1.1) hue-rotate(320deg) sepia(0.15)', 'Cottage'],
  cleangirl: ['Clean girl', 'brightness(1.12) contrast(1.02) saturate(0.85) sepia(0.1)', 'Cottage'],
  coastal: ['Coastal', 'hue-rotate(10deg) saturate(0.8) brightness(1.15) contrast(0.9)', 'Cottage'],
  quiet: ['Quiet luxury', 'grayscale(0.35) contrast(1.05) brightness(1.05) sepia(0.15)', 'Cottage'],
  autumn: ['Autumn', 'sepia(0.45) saturate(1.6) hue-rotate(-18deg) contrast(1.05)', 'Cottage'],
  club: ['Club', 'brightness(0.75) contrast(1.4) saturate(1.8) hue-rotate(280deg)', 'Night'],
  neonblue: ['Neon blue', 'hue-rotate(200deg) saturate(2.5) contrast(1.3) brightness(0.85)', 'Night'],
  redroom: ['Red room', 'sepia(1) hue-rotate(-50deg) saturate(3) brightness(0.8) contrast(1.2)', 'Night'],
  moon: ['Moonlight', 'grayscale(0.3) hue-rotate(200deg) brightness(0.85) contrast(1.15) saturate(1.4)', 'Night'],
  techno: ['Tech noir', 'grayscale(0.8) contrast(1.5) brightness(0.7) hue-rotate(190deg) sepia(0.2)', 'Night'],
  highkey: ['High key', 'grayscale(1) brightness(1.35) contrast(0.8)', 'Mono'],
  lowkey: ['Low key', 'grayscale(1) brightness(0.65) contrast(1.6)', 'Mono'],
  silver: ['Silver', 'grayscale(1) contrast(1.2) brightness(1.05)', 'Mono'],
  newsprint: ['Newsprint', 'grayscale(1) contrast(0.9) sepia(0.15) brightness(1.05)', 'Mono'],
  cyano: ['Cyanotype', 'sepia(1) hue-rotate(170deg) saturate(2.2) brightness(0.95)', 'Mono'],
  rosegold: ['Rose gold', 'grayscale(0.6) sepia(0.5) hue-rotate(-20deg) saturate(1.6) brightness(1.1)', 'Mono'],
};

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

export const STRIP_COLORS = ['#111111', '#ffffff', '#bdbdbd', '#f7c6d9', '#bfe3f5', '#d6efc7', '#fff1b8', '#e3d0f7', '#f4ecdc', '#7a1f2e', '#1f2a44', '#c8d5b9', '#e8b4a0', '#ff6fae'];
export const PHOTO_COUNTS = [3, 4, 6];

export function inkFor(hex) {
  const [red, green, blue] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  return red * 0.299 + green * 0.587 + blue * 0.114 > 150 ? '#111111' : '#ffffff';
}
