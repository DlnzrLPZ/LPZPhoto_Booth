const FILTERS = {
  normal: ['Normal', 'none'],
  bw: ['B&W', 'grayscale(1) contrast(1.1)'],
  sepia: ['Sepia', 'sepia(0.85) saturate(1.1)'],
  warm: ['Warm', 'sepia(0.3) saturate(1.5) hue-rotate(-10deg)'],
  cool: ['Cool', 'hue-rotate(40deg) saturate(0.9)'],
  vivid: ['Vivid', 'saturate(1.9) contrast(1.1)'],
  fade: ['Fade', 'contrast(0.8) brightness(1.15) saturate(0.7)'],
  noir: ['Noir', 'grayscale(1) contrast(1.6) brightness(0.85)'],
  retro: ['Retro', 'sepia(0.5) hue-rotate(-20deg) saturate(1.6) contrast(0.9)'],
  dream: ['Dream', 'brightness(1.1) contrast(0.9) saturate(1.3) blur(0.6px)'],
  pop: ['Pop', 'saturate(2.6) contrast(1.2)'],
  mint: ['Mint', 'hue-rotate(110deg) saturate(1.2) brightness(1.05)'],
  rose: ['Rose', 'sepia(0.35) hue-rotate(300deg) saturate(1.6)'],
  night: ['Night', 'brightness(0.8) contrast(1.2) hue-rotate(190deg) saturate(1.3)'],
  invert: ['Invert', 'invert(1) hue-rotate(180deg)'],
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

const STRIP_COLORS = ['#111111', '#ffffff', '#bdbdbd', '#f7c6d9', '#bfe3f5', '#d6efc7', '#fff1b8', '#e3d0f7'];
const inkFor = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? '#111111' : '#ffffff';
};
const SHOTS = 4;

const $ = (id) => document.getElementById(id);
const video = $('video'), remote = $('remote'), stage = $('stage'), count = $('count'), flash = $('flash');
let stream, cameraFacing = 'user', switchingCamera = false;
const mediaCalls = new Set();
const takeBtn = $('take'), downloadBtn = $('download'), resetBtn = $('reset');
const switchCameraBtn = $('switchCamera');
const state = { filter: 'normal', stickers: new Set(), timer: 3, color: '#111111', layout: 'vertical', shots: [], busy: false };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function animateChange(el) {
  el.classList.remove('changed');
  void el.offsetWidth;
  el.classList.add('changed');
}
function setShotText(text) {
  $('shotText').textContent = text;
  animateChange($('shotText'));
}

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
    video.style.filter = remote.style.filter = FILTERS[id][1];
    $('filterText').textContent = 'Filter: ' + name;
    animateChange($('filterText'));
  };
  $('filters').append(b);
}

// stickers: a toggle button each; drag one on the stage to move it, slider or arrow keys to resize or nudge
const stickerImgs = {};
let selected = null, drag = null;
const sizeInput = $('size');
function place(id) {
  const s = STICKERS[id], img = stickerImgs[id];
  img.style.cssText = `left:${s.x * 100}%;top:${s.y * 100}%;width:${s.w * 100}%`;
}
function move(id, x, y) {
  const s = STICKERS[id];
  const r = $('stickers').getBoundingClientRect();
  s.x = Math.min(Math.max(x, 0), 1 - s.w);
  s.y = Math.min(Math.max(y, 0), 1 - (s.w * r.width) / r.height);
  place(id);
}
function select(id) {
  selected = id;
  for (const k in stickerImgs) stickerImgs[k].classList.toggle('sel', k === id);
  sizeInput.disabled = !id;
  if (id) sizeInput.value = Math.round(STICKERS[id].w * 100);
}
sizeInput.oninput = () => {
  STICKERS[selected].w = sizeInput.value / 100;
  move(selected, STICKERS[selected].x, STICKERS[selected].y);
};

for (const [id, s] of Object.entries(STICKERS)) {
  const img = new Image();
  img.src = s.src;
  img.alt = s.label + ' sticker';
  img.hidden = true;
  img.tabIndex = 0;
  img.draggable = false;
  $('stickers').append(img);
  stickerImgs[id] = img;
  place(id);

  img.onpointerdown = (e) => {
    select(id);
    img.setPointerCapture(e.pointerId);
    const r = $('stickers').getBoundingClientRect();
    drag = { dx: e.clientX - r.left - s.x * r.width, dy: e.clientY - r.top - s.y * r.height };
  };
  img.onpointermove = (e) => {
    if (!drag || selected !== id) return;
    const r = $('stickers').getBoundingClientRect();
    move(id, (e.clientX - r.left - drag.dx) / r.width, (e.clientY - r.top - drag.dy) / r.height);
  };
  img.onpointerup = img.onpointercancel = () => (drag = null);
  img.onfocus = () => select(id);
  img.onkeydown = (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    move(id, s.x + d[0] * 0.02, s.y + d[1] * 0.02);
  };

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
    if (on) select(id);
    else if (selected === id) select(null);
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
function setColor(hex) {
  state.color = hex;
  $('strip').style.setProperty('--bg', hex);
  $('strip').style.setProperty('--fg', inkFor(hex));
}
for (const hex of STRIP_COLORS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'swatch';
  b.style.setProperty('--c', hex);
  b.setAttribute('aria-label', 'Strip color ' + hex);
  b.setAttribute('aria-pressed', hex === state.color);
  b.onclick = () => {
    setColor(hex);
    press($('swatches'), b);
    $('custom').value = hex;
  };
  $('swatches').append(b);
}
$('custom').oninput = (e) => {
  setColor(e.target.value);
  press($('swatches'), null);
};
setColor(state.color);
$('caption').oninput = (e) => ($('cap').textContent = e.target.value);

// theme: the inline script in index.html sets data-theme before first paint
const root = document.documentElement;
const showTheme = () => ($('theme').textContent = root.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode');
$('theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  showTheme();
};
showTheme();

// strip layout
const strip = $('strip');
$('layout-picker').addEventListener('click', (e) => {
  const b = e.target.closest('[data-layout]');
  if (!b) return;
  state.layout = b.dataset.layout;
  strip.classList.toggle('collage', state.layout === 'collage');
  $('layout-picker').querySelectorAll('[data-layout]').forEach((button) =>
    button.setAttribute('aria-pressed', button === b)
  );
});

// camera
async function startCamera() {
  $('notice').hidden = true;
  if (!navigator.mediaDevices?.getUserMedia) {
    return showNotice("This browser can't open the camera. Open the site over https, or use a current Chrome, Firefox or Safari.");
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false,
    });
    video.srcObject = stream;
    cameraFacing = stream.getVideoTracks()[0]?.getSettings().facingMode || 'user';
    updateCameraControl();
    takeBtn.disabled = false;
    switchCameraBtn.disabled = false;
  } catch {
    showNotice('The camera is blocked. Allow camera access for this site in your browser, then press Try again.');
  }
}
function updateCameraControl() {
  switchCameraBtn.textContent = cameraFacing === 'environment' ? 'Use front camera' : 'Use rear camera';
  video.style.transform = cameraFacing === 'environment' ? 'none' : 'scaleX(-1)';
  $('cameraMsg').textContent = cameraFacing === 'environment' ? 'Rear camera' : 'Front camera';
  $('cameraNotice').hidden = true;
}
async function switchCamera() {
  if (!stream || state.busy || switchingCamera) return;
  switchingCamera = true;
  switchCameraBtn.disabled = true;
  const oldStream = stream;
  const oldTrack = oldStream.getVideoTracks()[0];
  const nextFacing = cameraFacing === 'environment' ? 'user' : 'environment';
  let nextStream;
  const changedSenders = [];
  try {
    nextStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { exact: nextFacing }, width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false,
    });
    const nextTrack = nextStream.getVideoTracks()[0];
    if (!nextTrack) throw new Error('No video track was returned.');

    for (const call of mediaCalls) {
      const sender = call.peerConnection?.getSenders().find((item) => item.track?.kind === 'video');
      if (!sender) throw new Error('The online video connection is not ready to switch cameras.');
      await sender.replaceTrack(nextTrack);
      changedSenders.push(sender);
    }

    stream = nextStream;
    cameraFacing = nextFacing;
    video.srcObject = nextStream;
    updateCameraControl();
    oldStream.getTracks().forEach((track) => track.stop());
  } catch {
    for (const sender of changedSenders) {
      try { await sender.replaceTrack(oldTrack); } catch {}
    }
    nextStream?.getTracks().forEach((track) => track.stop());
    const message = `Couldn't open the ${nextFacing === 'environment' ? 'rear' : 'front'} camera. Keeping the current camera.`;
    $('cameraMsg').textContent = message;
    $('cameraNotice').textContent = message;
    $('cameraNotice').hidden = false;
    animateChange($('cameraMsg'));
  } finally {
    switchingCamera = false;
    switchCameraBtn.disabled = false;
  }
}
switchCameraBtn.onclick = switchCamera;
function showNotice(text) {
  $('noticeText').textContent = text;
  $('notice').hidden = false;
}
$('retry').onclick = startCamera;

// draw a video into a box, cropped to fill it
function drawCover(ctx, v, dx, dy, dw, dh, mirror) {
  const k = Math.max(dw / v.videoWidth, dh / v.videoHeight);
  const sw = dw / k, sh = dh / k;
  ctx.save();
  ctx.translate(mirror ? dx + dw : dx, dy);
  if (mirror) ctx.scale(-1, 1);
  ctx.drawImage(v, (v.videoWidth - sw) / 2, (v.videoHeight - sh) / 2, sw, sh, 0, 0, dw, dh);
  ctx.restore();
}

// capture one 800x600 photo: what the stage shows, with filter and stickers baked in.
// Paired, you take the left half and your friend the right; stickers sit on your half.
function capture() {
  const W = 800, H = 600;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const paired = stage.classList.contains('paired');
  const sw = paired ? W / 2 : W;
  ctx.filter = FILTERS[state.filter][1]; // shortcut: ignored where ctx.filter is missing (older Safari), upgrade by pixel-filtering
  drawCover(ctx, video, 0, 0, sw, H, cameraFacing !== 'environment');
  if (paired) drawCover(ctx, remote, sw, 0, sw, H, false);
  ctx.filter = 'none';
  for (const id of state.stickers) {
    const s = STICKERS[id];
    ctx.drawImage(stickerImgs[id], s.x * sw, s.y * H, s.w * sw, s.w * sw);
  }
  return c;
}

function renderStrip() {
  const frames = $('strip').querySelectorAll('.frame');
  frames.forEach((f, i) => {
    const shot = state.shots[i];
    f.classList.toggle('full', Boolean(shot));
    f.replaceChildren();
    if (shot) {
      f.append(shot);
      const retake = document.createElement('button');
      retake.type = 'button';
      retake.className = 'frame-retake';
      retake.textContent = 'Retake';
      retake.setAttribute('aria-label', `Retake photo ${i + 1}`);
      retake.disabled = state.busy;
      retake.onclick = () => {
        if (state.busy) return;
        if (conn?.open) conn.send({ type: 'retake', timer: state.timer, index: i });
        run(state.timer, i);
      };
      f.append(retake);
    } else {
      f.textContent = i === state.shots.length ? 'Next photo' : '';
    }
  });
  $('stripCount').textContent = `${state.shots.length} of ${SHOTS}`;
  downloadBtn.disabled = resetBtn.disabled = state.busy || state.shots.length === 0;
}

async function run(timer, frameIndex = null) {
  if (state.busy) return;
  if (frameIndex !== null && (!Number.isInteger(frameIndex) || !state.shots[frameIndex])) return;
  timer = [3, 5].includes(Number(timer)) ? Number(timer) : 3;
  state.busy = true;
  if (frameIndex === null) state.shots = [];
  takeBtn.disabled = true;
  renderStrip();
  const indexes = frameIndex === null ? Array.from({ length: SHOTS }, (_, i) => i) : [frameIndex];
  let completed = true;
  try {
    for (const i of indexes) {
      setShotText(`${frameIndex === null ? 'Photo' : 'Retaking photo'} ${i + 1} of ${SHOTS}`);
      for (let n = timer; n > 0; n--) {
        count.textContent = n;
        count.hidden = false;
        await sleep(1000);
      }
      count.hidden = true;
      state.shots[i] = capture();
      renderStrip();
      flash.classList.add('on');
      requestAnimationFrame(() => requestAnimationFrame(() => flash.classList.remove('on')));
      await sleep(320);
    }
  } catch {
    completed = false;
    $('cameraMsg').textContent = 'The photo could not be captured. Check that your camera is still active.';
    animateChange($('cameraMsg'));
  } finally {
    count.hidden = true;
    state.busy = false;
    takeBtn.disabled = !stream;
    setShotText(completed ? (frameIndex === null ? 'Done' : `Photo ${frameIndex + 1} retaken`) : 'Capture failed');
    renderStrip();
  }
}
takeBtn.onclick = () => {
  conn?.open && conn.send({ type: 'start', timer: state.timer }); // friend's booth runs the same countdown
  run(state.timer);
};

resetBtn.onclick = () => {
  state.shots = [];
  setShotText('Ready');
  renderStrip();
};

downloadBtn.onclick = () => {
  const P = 40, gap = 20, capH = 90;
  const collage = state.layout === 'collage';
  const fw = collage ? 420 : 560, fh = fw * 3 / 4;
  const W = collage ? fw * 2 + gap + P * 2 : fw + P * 2;
  const H = collage ? fh * 2 + gap + P + capH : P + SHOTS * fh + (SHOTS - 1) * gap + capH;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const bg = state.color, fg = inkFor(bg);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  state.shots.forEach((shot, i) => {
    const x = collage ? P + (i % 2) * (fw + gap) : P;
    const y = collage ? P + Math.floor(i / 2) * (fh + gap) : P + i * (fh + gap);
    ctx.drawImage(shot, x, y, fw, fh);
  });
  ctx.fillStyle = fg;
  ctx.font = "500 28px 'Schibsted Grotesk', system-ui, sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText($('caption').value, W / 2, H - capH / 2 + 4, W - P * 2);
  c.toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = collage ? 'photo-collage.png' : 'photo-strip.png';
    a.click();
    URL.revokeObjectURL(a.href);
  });
};

// online mode: the room code is the PeerJS id; the host answers the guest's call with their camera
const PREFIX = 'lpzbooth-'; // keeps our ids apart from other apps on the free PeerJS server

// TURN relay for networks that block direct links (school Wi-Fi, some phone data).
// Paste the username and password from your expressturn.com dashboard.
// Anyone can read these in the page source, so use a free account made for this site.
const TURN_USER = '000000002112458803';
const TURN_PASS = 'yMYz/Rzm1C/4wy3kgfwDEw6yRH8=';
const ICE_SERVERS = [{ urls: 'stun:free.expressturn.com:3478' }, { urls: 'stun:stun.l.google.com:19302' }];
if (TURN_USER && TURN_PASS) {
  ICE_SERVERS.push({
    urls: [
      'turn:free.expressturn.com:3478',
      'turn:free.expressturn.com:3478?transport=tcp',
      'turn:free.expressturn.com:443?transport=tcp',
      'turns:free.expressturn.com:443',
    ],
    username: TURN_USER,
    credential: TURN_PASS,
  });
}
const newPeer = (id) => new Peer(id, { config: { iceServers: ICE_SERVERS } });

let peer, conn;
function trackMediaCall(call) {
  mediaCalls.add(call);
  call.on('close', () => mediaCalls.delete(call));
  return call;
}
const roomMsg = (t) => {
  $('roomMsg').textContent = t;
  animateChange($('roomMsg'));
};
const showCode = (code) => {
  $('code').textContent = code;
  ['code', 'copyCode', 'copyLink'].forEach((id) => ($(id).hidden = !code));
};

function leave() {
  peer?.destroy();
  peer = conn = null;
  mediaCalls.clear();
  stage.classList.remove('paired');
  remote.srcObject = null;
  showCode('');
}

function listen() {
  peer.on('call', (call) => {
    trackMediaCall(call);
    call.answer(stream);
    call.on('stream', showRemote);
  });
  peer.on('connection', setConn);
  peer.on('error', (e) =>
    roomMsg(
      e.type === 'peer-unavailable'
        ? 'No room with that code. Check it and try again.'
        : "Couldn't connect. Some school Wi-Fi and phone data block direct links, so try another network."
    )
  );
}

function showRemote(s) {
  remote.srcObject = s;
  remote.onloadedmetadata = () => stage.classList.add('paired');
}

function setConn(c) {
  conn = c;
  c.on('open', () => roomMsg('Connected. Either of you can press Take 4 photos.'));
  c.on('data', (m) => {
    if (m.type === 'start') run(m.timer);
    if (m.type === 'retake') run(m.timer, Number(m.index));
  });
  c.on('close', () => {
    stage.classList.remove('paired');
    roomMsg('Your friend left the room.');
  });
}

function make() {
  if (!stream) return roomMsg('Allow your camera first, then make a room.');
  leave();
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const code = Array.from(bytes, (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
  peer = newPeer(PREFIX + code);
  listen();
  peer.on('open', () => {
    showCode(code);
    roomMsg('Send the code to your friend. Waiting for them to join.');
  });
}

function join(code) {
  if (!stream) return roomMsg('Allow your camera first, then join a room.');
  leave();
  const id = PREFIX + code.trim().toUpperCase();
  peer = newPeer();
  listen();
  peer.on('open', () => {
    setConn(peer.connect(id));
    trackMediaCall(peer.call(id, stream)).on('stream', showRemote);
    roomMsg('Connecting...');
  });
}

function setMode(mode) {
  press($('modes'), $('modes').querySelector(`[data-mode="${mode}"]`));
  $('room').hidden = mode !== 'online';
  if (mode === 'solo') leave();
}
$('modes').onclick = (e) => e.target.dataset.mode && setMode(e.target.dataset.mode);
$('make').onclick = make;
$('joinBtn').onclick = () => join($('join').value);
$('copyCode').onclick = () => navigator.clipboard.writeText($('code').textContent);
$('copyLink').onclick = () =>
  navigator.clipboard.writeText(`${location.origin}${location.pathname}?room=${$('code').textContent}`);

renderStrip();
const roomParam = new URLSearchParams(location.search).get('room'); // shared link: join straight away
startCamera().then(() => {
  if (!roomParam) return;
  setMode('online');
  $('join').value = roomParam;
  join(roomParam);
});
