// Fallback for browsers whose canvas has no `context.filter` (older iPhones): the preview
// still shows the CSS filter, but the saved photo would come out plain. This applies the
// same CSS filter string to the pixels by hand. blur() is skipped (it is tiny in every preset).
export const canvasFilterSupported = typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype;

// each op turns one filter function into a 3x3 color matrix (CSS Filter Effects spec)
const MATRIX = {
  grayscale: (a) => { const k = 1 - a; return [.2126 + .7874 * k, .7152 - .7152 * k, .0722 - .0722 * k, .2126 - .2126 * k, .7152 + .2848 * k, .0722 - .0722 * k, .2126 - .2126 * k, .7152 - .7152 * k, .0722 + .9278 * k]; },
  sepia: (a) => { const k = 1 - a; return [.393 + .607 * k, .769 - .769 * k, .189 - .189 * k, .349 - .349 * k, .686 + .314 * k, .168 - .168 * k, .272 - .272 * k, .534 - .534 * k, .131 + .869 * k]; },
  saturate: (s) => [.213 + .787 * s, .715 - .715 * s, .072 - .072 * s, .213 - .213 * s, .715 + .285 * s, .072 - .072 * s, .213 - .213 * s, .715 - .715 * s, .072 + .928 * s],
  'hue-rotate': (deg) => {
    const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
    return [.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928,
      .213 - c * .213 + s * .143, .715 + c * .285 + s * .140, .072 - c * .072 - s * .283,
      .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072];
  },
};

function parse(css) {
  const ops = [];
  for (const [, name, raw] of css.matchAll(/([a-z-]+)\(([^)]*)\)/g)) {
    let v = parseFloat(raw);
    if (raw.includes('%')) v /= 100;
    if (name === 'brightness' || name === 'contrast' || name === 'invert') ops.push({ name, v });
    else if (MATRIX[name]) ops.push({ m: MATRIX[name](v) });
  }
  return ops;
}

export function applyCssFilter(context, width, height, css) {
  const ops = parse(css);
  if (!ops.length) return;
  const image = context.getImageData(0, 0, width, height), p = image.data;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  for (let i = 0; i < p.length; i += 4) {
    let r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255;
    for (const op of ops) {
      if (op.m) {
        const m = op.m;
        [r, g, b] = [clamp(m[0] * r + m[1] * g + m[2] * b), clamp(m[3] * r + m[4] * g + m[5] * b), clamp(m[6] * r + m[7] * g + m[8] * b)];
      } else if (op.name === 'invert') { r += op.v * (1 - 2 * r); g += op.v * (1 - 2 * g); b += op.v * (1 - 2 * b); }
      else if (op.name === 'brightness') { r = clamp(r * op.v); g = clamp(g * op.v); b = clamp(b * op.v); }
      else { r = clamp((r - .5) * op.v + .5); g = clamp((g - .5) * op.v + .5); b = clamp((b - .5) * op.v + .5); }
    }
    p[i] = r * 255; p[i + 1] = g * 255; p[i + 2] = b * 255;
  }
  context.putImageData(image, 0, 0);
}
