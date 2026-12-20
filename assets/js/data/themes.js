// Surprise me looks: each theme is one set of filters, sticker packs, strip colors and frames that go together.
// Filter ids come from filters.js, pack names from stickers.js, colors from STRIP_COLORS in strip.js.
export const THEMES = [
  {
    name: 'Seoul 4-cut',
    filters: ['clean', 'glow', 'cream', 'natural', 'monosoft', 'cooltone'],
    packs: ['Korean', 'Cute'],
    colors: ['#ffffff', '#f7c6d9', '#bfe3f5', '#111111'],
    frames: ['plain', 'round'],
  },
  {
    name: 'Purikura',
    filters: ['purikura', 'sakura', 'soft', 'candy', 'dream'],
    packs: ['Japan', 'Cute', 'Y2K'],
    colors: ['#f7c6d9', '#e3d0f7', '#fff1b8', '#ff6fae'],
    frames: ['round', 'hearts', 'stars'],
  },
  {
    name: 'Bangkok sparkle',
    filters: ['digicam', 'flash', 'bubblegum', 'glow'],
    packs: ['Thai', 'Y2K', 'Unicorn'],
    colors: ['#ff6fae', '#e3d0f7', '#fff1b8', '#bfe3f5'],
    frames: ['stars', 'hearts'],
  },
  {
    name: '90s booth',
    filters: ['bw', 'noir', 'highkey', 'silver', 'newsprint'],
    packs: ['Web', 'Indie'],
    colors: ['#111111', '#ffffff', '#bdbdbd'],
    frames: ['film', 'plain'],
  },
  {
    name: 'Retro Polaroid',
    filters: ['instant', 'portra', 'expired', 'disposable', 'gold'],
    packs: ['Indie', 'Cottage'],
    colors: ['#f4ecdc', '#ffffff', '#e8b4a0'],
    frames: ['plain', 'round'],
  },
  {
    name: 'Vapor night',
    filters: ['vapor', 'frutiger', 'synth', 'sunset'],
    packs: ['Vapor', 'Neon'],
    colors: ['#1f2a44', '#111111', '#7a1f2e'],
    frames: ['film', 'party'],
  },
  {
    name: 'Cottage',
    filters: ['cottage', 'coquette', 'cleangirl', 'dustyrose'],
    packs: ['Cottage', 'Coquette'],
    colors: ['#c8d5b9', '#f4ecdc', '#f7c6d9'],
    frames: ['round', 'plain'],
  },
];

// Spots around the edge of the photo, so emoji and text stickers stay off the face: [x, y] as fractions.
export const STICKER_SLOTS = [[0.04, 0.06], [0.8, 0.06], [0.03, 0.4], [0.82, 0.4], [0.05, 0.74], [0.8, 0.74], [0.42, 0.8]];
