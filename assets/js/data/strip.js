// Strip options: color swatches, photo counts and readable text color.
export const STRIP_COLORS = ['#111111', '#ffffff', '#bdbdbd', '#f7c6d9', '#bfe3f5', '#d6efc7', '#fff1b8', '#e3d0f7', '#f4ecdc', '#7a1f2e', '#1f2a44', '#c8d5b9', '#e8b4a0', '#ff6fae'];
export const PHOTO_COUNTS = [3, 4, 6];

export function inkFor(hex) {
  const [red, green, blue] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  return red * 0.299 + green * 0.587 + blue * 0.114 > 150 ? '#111111' : '#ffffff';
}

// Caption fonts: weight, size on the downloaded strip, family.
export const FONTS = {
  clean: [500, 28, "'Schibsted Grotesk', system-ui, sans-serif"],
  hand: [700, 40, "'LPZ Hand', cursive"],
  type: [700, 28, "'LPZ Type', monospace"],
  bold: [400, 32, "'LPZ Bold', Impact, sans-serif"],
};

// One tip per shot, like the four-frame story of a real booth.
export const POSES = ['Polite smile', 'Giggle', 'Silly pose', 'Pure chaos', 'Wink', 'Cool', 'Surprise', 'Big hug'];
// Two people online: start calm, finish silly. Hand heart works well because each makes half.
export const POSES_PAIR = ['Fake serious', 'Peace sign', 'Hand heart, half each', 'Funny faces', 'Big hug', 'Laugh at each other', 'Whisper a secret', 'Point at each other'];
// Emoji frames reuse the film layout: the emoji run down both sides.
export const EMOJI_FRAMES = { hearts: '\u{1F496}', stars: '\u2B50', party: '\u{1F389}' };
