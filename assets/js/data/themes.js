// Surprise me looks. Everything in a theme is hand-picked so the result always matches.
// Filter ids come from filters.js, sticker labels (by pack) from stickers.js, colors from STRIP_COLORS in strip.js.
// words: text stickers (at most one is used). looks: [strip color, frame] pairs. effects: grain, vignette, stamp.
export const THEMES = [
  {
    name: 'Seoul 4-cut',
    filters: ['clean', 'glow', 'cream', 'natural', 'cooltone'],
    stickers: { Korean: ['Finger heart', 'Peace', 'Heart hands', 'Love letter', 'Camera'] },
    words: { Korean: ['Saranghae', 'Fighting', 'Four cuts'] },
    props: ['Bow', 'Cat ears'],
    effects: [],
    looks: [['#ffffff', 'plain'], ['#111111', 'plain'], ['#bfe3f5', 'round'], ['#f7c6d9', 'round']],
  },
  {
    name: 'Purikura',
    filters: ['purikura', 'sakura', 'soft', 'candy', 'dream'],
    stickers: { Japan: ['Sakura'], Cute: ['Strawberry', 'Bunny', 'Cherries', 'Blossom'], Y2K: ['Sparkles', 'Ribbon'] },
    words: { Japan: ['Kawaii', 'Peace'] },
    props: ['Cat ears', 'Bow', 'Crown'],
    effects: [],
    looks: [['#f7c6d9', 'hearts'], ['#f7c6d9', 'round'], ['#e3d0f7', 'stars'], ['#fff1b8', 'round']],
  },
  {
    name: 'Thai trip',
    filters: ['flash', 'glow', 'goldenglow', 'digicam'],
    stickers: { Thai: ['Elephant', 'Tuk tuk', 'Mango', 'Lotus', 'Wai', 'Coconut', 'Temple', 'Thai tea'] },
    words: { Thai: ['Hello', 'Fighting', 'Cute'] },
    props: ['Sunglasses'],
    effects: ['stamp'],
    looks: [['#fff1b8', 'plain'], ['#1f2a44', 'stars'], ['#d6efc7', 'round']],
  },
  {
    name: 'Y2K party',
    filters: ['digicam', 'flash', 'bubblegum', 'ccd'],
    stickers: { Y2K: ['Butterfly', 'CD', 'Pager', 'Disco ball', 'Sparkling heart', 'Sparkles'] },
    words: { Y2K: ['Y2K text', 'Luv u'] },
    props: ['Sunglasses', 'Crown'],
    effects: ['stamp'],
    looks: [['#ff6fae', 'stars'], ['#e3d0f7', 'hearts'], ['#bfe3f5', 'party']],
  },
  {
    name: '90s booth',
    filters: ['bw', 'noir', 'silver', 'newsprint'],
    stickers: { Indie: ['Film', 'Radio', 'Skateboard'], Web: ['Floppy disk', 'Joystick', 'Phone'] },
    words: { Web: ['LOL', 'BFF'], Indie: ['Selfie'] },
    props: ['Sunglasses', 'Mustache'],
    effects: ['grain', 'vignette'],
    looks: [['#111111', 'film'], ['#ffffff', 'plain'], ['#bdbdbd', 'film']],
  },
  {
    name: 'Retro Polaroid',
    filters: ['instant', 'portra', 'expired', 'disposable', 'gold'],
    stickers: { Indie: ['Film', 'Sunflower', 'Coffee', 'Leaf', 'Cactus', 'Mountain'] },
    words: { Indie: ['TBT', 'YOLO'] },
    props: ['Flower'],
    effects: ['grain', 'stamp'],
    looks: [['#f4ecdc', 'plain'], ['#ffffff', 'plain'], ['#e8b4a0', 'round']],
  },
  {
    name: 'Vapor night',
    filters: ['vapor', 'frutiger', 'synth', 'sunset'],
    stickers: { Vapor: ['Palm tree', 'Sunset', 'Dolphin', 'Saturn', 'Wave', 'Crystal ball'], Neon: ['City dusk', 'Synth'] },
    words: { Vapor: ['Dream', 'Vapor'], Neon: ['Night'] },
    props: ['Sunglasses'],
    effects: ['grain'],
    looks: [['#1f2a44', 'film'], ['#111111', 'party'], ['#7a1f2e', 'film']],
  },
  {
    name: 'Cottage',
    filters: ['cottage', 'cleangirl', 'dustyrose'],
    stickers: { Cottage: ['Mushroom', 'Bee', 'Basket', 'Honey', 'Teapot', 'Rabbit'] },
    words: { Cottage: ['Cozy'] },
    props: ['Flower'],
    effects: ['vignette'],
    looks: [['#c8d5b9', 'round'], ['#f4ecdc', 'plain']],
  },
  {
    name: 'Coquette',
    filters: ['coquette', 'dustyrose', 'soft'],
    stickers: { Coquette: ['Ballet shoes', 'Swan', 'White heart', 'Pink heart', 'Tulip', 'Bouquet'] },
    words: { Coquette: ['Bow', 'Darling'] },
    props: ['Bow', 'Halo'],
    effects: [],
    looks: [['#f7c6d9', 'round'], ['#ffffff', 'hearts'], ['#f4ecdc', 'plain']],
  },
];

// Spots around the edge of the photo, so emoji and text stickers stay off the face: [x, y] as fractions.
export const STICKER_SLOTS = [[0.04, 0.06], [0.8, 0.06], [0.03, 0.4], [0.82, 0.4], [0.05, 0.74], [0.8, 0.74], [0.42, 0.8]];
