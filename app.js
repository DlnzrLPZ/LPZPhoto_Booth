const FILTERS = {
  normal: ['Normal', 'none'],
  bw: ['B&W', 'grayscale(1) contrast(1.1)'],
  sepia: ['Sepia', 'sepia(0.85) saturate(1.1)'],
  warm: ['Warm', 'sepia(0.3) saturate(1.5) hue-rotate(-10deg)'],
  cool: ['Cool', 'hue-rotate(40deg) saturate(0.9)'],
  vivid: ['Vivid', 'saturate(1.9) contrast(1.1)'],
  fade: ['Fade', 'contrast(0.8) brightness(1.15) saturate(0.7)'],
};

// x, y, w are fractions of the photo width/height; stickers are square.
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
  sparkle: { label: 'Sparkle', x: 0.76, y: 0.6, w: 0.14, src: svg('<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>') },
};

const STRIP_COLORS = { black: ['#111111', '#ffffff'], white: ['#ffffff', '#111111'], gray: ['#bdbdbd', '#111111'] };
const SHOTS = 4;

const $ = (id) => document.getElementById(id);
const video = $('video'), count = $('count'), flash = $('flash');
const takeBtn = $('take'), downloadBtn = $('download'), resetBtn = $('reset');
const state = { filter: 'normal', stickers: new Set(), timer: 3, color: 'black', shots: [], busy: false };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function press(group, btn) {
  group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === btn));
}

// filters
for (const [id, [name]] of Object.entries(FILTERS)) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'tb';
  b.textContent = name;
  b.setAttribute('aria-pressed', id === state.filter);
  b.onclick = () => {
    state.filter = id;
    press($('filters'), b);
    video.style.filter = FILTERS[id][1];
    $('filterText').textContent = 'Filter: ' + name;
  };
  $('filters').append(b);
}

// stickers: one overlay image and one toggle button each
const stickerImgs = {};
for (const [id, s] of Object.entries(STICKERS)) {
  const img = new Image();
  img.src = s.src;
  img.alt = '';
  img.hidden = true;
  img.style.cssText = `left:${s.x * 100}%;top:${s.y * 100}%;width:${s.w * 100}%`;
  $('stickers').append(img);
  stickerImgs[id] = img;

  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'ib';
  b.setAttribute('aria-label', s.label + ' sticker');
  b.setAttribute('aria-pressed', 'false');
  b.innerHTML = `<img src="${s.src}" alt="">`;
  b.onclick = () => {
    const on = !state.stickers.has(id);
    on ? state.stickers.add(id) : state.stickers.delete(id);
    img.hidden = !on;
    b.setAttribute('aria-pressed', on);
  };
  $('stickerBtns').append(b);
}

// timer, strip color, caption
$('timers').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  state.timer = Number(b.dataset.timer);
  press($('timers'), b);
};
$('colors').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  state.color = b.dataset.color;
  $('strip').dataset.color = state.color;
  press($('colors'), b);
};
$('caption').oninput = (e) => ($('cap').textContent = e.target.value);

// camera
async function startCamera() {
  $('notice').hidden = true;
  if (!navigator.mediaDevices?.getUserMedia) {
    return showNotice("This browser can't open the camera. Open the site over https, or use a current Chrome, Firefox or Safari.");
  }
  try {
    video.srcObject = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false,
    });
    takeBtn.disabled = false;
  } catch {
    showNotice('The camera is blocked. Allow camera access for this site in your browser, then press Try again.');
  }
}
function showNotice(text) {
  $('noticeText').textContent = text;
  $('notice').hidden = false;
}
$('retry').onclick = startCamera;

// capture one 800x600 photo: what the stage shows, with filter and stickers baked in
function capture() {
  const W = 800, H = 600;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const vw = video.videoWidth, vh = video.videoHeight;
  const k = Math.max(W / vw, H / vh);
  const sw = W / k, sh = H / k;
  ctx.save();
  ctx.filter = FILTERS[state.filter][1]; // shortcut: ignored where ctx.filter is missing (older Safari), upgrade by pixel-filtering
  ctx.translate(W, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, W, H);
  ctx.restore();
  for (const id of state.stickers) {
    const s = STICKERS[id];
    ctx.drawImage(stickerImgs[id], s.x * W, s.y * H, s.w * W, s.w * W);
  }
  return c;
}

function renderStrip() {
  const frames = $('strip').querySelectorAll('.frame');
  frames.forEach((f, i) => {
    const shot = state.shots[i];
    f.classList.toggle('full', Boolean(shot));
    if (shot) f.replaceChildren(shot);
    else f.textContent = i === state.shots.length ? 'Next photo' : '';
  });
  $('stripCount').textContent = `${state.shots.length} of ${SHOTS}`;
  downloadBtn.disabled = resetBtn.disabled = state.busy || state.shots.length === 0;
}

async function run() {
  if (state.busy) return;
  state.busy = true;
  state.shots = [];
  takeBtn.disabled = true;
  renderStrip();
  for (let i = 0; i < SHOTS; i++) {
    $('shotText').textContent = `Photo ${i + 1} of ${SHOTS}`;
    for (let n = state.timer; n > 0; n--) {
      count.textContent = n;
      count.hidden = false;
      await sleep(1000);
    }
    count.hidden = true;
    state.shots.push(capture());
    renderStrip();
    flash.classList.add('on');
    requestAnimationFrame(() => requestAnimationFrame(() => flash.classList.remove('on')));
    await sleep(700);
  }
  state.busy = false;
  takeBtn.disabled = false;
  $('shotText').textContent = 'Done';
  renderStrip();
}
takeBtn.onclick = run;

resetBtn.onclick = () => {
  state.shots = [];
  $('shotText').textContent = 'Ready';
  renderStrip();
};

downloadBtn.onclick = () => {
  const P = 40, fw = 560, fh = 420, gap = 20, capH = 90;
  const W = fw + P * 2, H = P + SHOTS * fh + (SHOTS - 1) * gap + capH;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const [bg, fg] = STRIP_COLORS[state.color];
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  state.shots.forEach((shot, i) => ctx.drawImage(shot, P, P + i * (fh + gap), fw, fh));
  ctx.fillStyle = fg;
  ctx.font = "500 28px 'Schibsted Grotesk', system-ui, sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText($('caption').value, W / 2, H - capH / 2 + 4, fw);
  c.toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'photo-strip.png';
    a.click();
    URL.revokeObjectURL(a.href);
  });
};

renderStrip();
startCamera();
