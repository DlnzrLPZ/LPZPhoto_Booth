import { $, animateChange, session } from '../core/state.js';
import { friendAsks, friendReady, run, setPhotoCount, setSpare } from './photos.js';
import { floatEmoji } from './cheer.js';

const PREFIX = 'lpzbooth-';

// TURN relay credentials are public in the page source; use a free account dedicated to this site.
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

function trackMediaCall(call) {
  session.mediaCalls.add(call);
  call.on('close', () => session.mediaCalls.delete(call));
  return call;
}

function setRoomMessage(text) {
  const message = $('roomMsg');
  message.textContent = text;
  animateChange(message);
}

function showCode(code) {
  $('code').textContent = code;
  ['code', 'copyCode', 'copyLink', 'showQr'].forEach((id) => ($(id).hidden = !code));
  $('qr').hidden = true;
}

export function leave() {
  session.peer?.destroy();
  session.peer = session.conn = null;
  session.mediaCalls.clear();
  $('stage').classList.remove('paired');
  $('remote').srcObject = null;
  showCode('');
}

function showRemote(stream) {
  $('remote').srcObject = stream;
  $('remote').onloadedmetadata = () => $('stage').classList.add('paired');
}

function setConnection(connection) {
  session.conn = connection;
  connection.on('open', () => setRoomMessage('Connected. Either of you can press Take photos.'));
  connection.on('data', (message) => {
    if (!message || typeof message !== 'object') return;
    if (message.type === 'ask') friendAsks();
    if (message.type === 'ready') friendReady();
    if (message.type === 'start') {
      setPhotoCount(message.count);
      setSpare(message.spare);
      run(message.timer);
    }
    if (message.type === 'cheer') floatEmoji(message.emoji);
    if (message.type === 'retake') run(message.timer, Number(message.index));
  });
  connection.on('close', () => {
    $('stage').classList.remove('paired');
    setRoomMessage('Your friend left the room.');
  });
}

function listen() {
  session.peer.on('call', (call) => {
    trackMediaCall(call);
    call.answer(session.stream);
    call.on('stream', showRemote);
  });
  // Rooms are for two people: turn away a third.
  session.peer.on('connection', (connection) => {
    if (session.conn?.open) return connection.on('open', () => connection.close());
    setConnection(connection);
  });
  session.peer.on('error', (error) =>
    setRoomMessage(
      error.type === 'peer-unavailable'
        ? 'No room with that code. Check it and try again.'
        : "Couldn't connect. Some school Wi-Fi and phone data block direct links, so try another network."
    )
  );
}

function makeRoom() {
  if (!session.stream) return setRoomMessage('Allow your camera first, then make a room.');
  leave();
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const code = Array.from(bytes, (byte) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[byte % 32]).join('');
  session.peer = newPeer(PREFIX + code);
  listen();
  session.peer.on('open', () => {
    showCode(code);
    setRoomMessage('Send the code to your friend. Waiting for them to join.');
  });
}

export function joinRoom(code) {
  if (!session.stream) return setRoomMessage('Allow your camera first, then join a room.');
  leave();
  const id = PREFIX + code.trim().toUpperCase();
  session.peer = newPeer();
  listen();
  session.peer.on('open', () => {
    setConnection(session.peer.connect(id));
    trackMediaCall(session.peer.call(id, session.stream)).on('stream', showRemote);
    setRoomMessage('Connecting...');
    const joining = session.peer;
    setTimeout(() => {
      if (session.peer === joining && !session.conn?.open) {
        setRoomMessage('Still connecting. Check the code, or try another network (school Wi-Fi can block rooms).');
      }
    }, 20000);
  });
}

const roomLink = () => `${location.origin}${location.pathname}?room=${$('code').textContent}`;

// qrcode-generator is vendored and loaded on first use.
let qrLoaded;
const loadQr = () =>
  (qrLoaded ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'assets/js/vendor/qrcode.min.js';
    script.onload = resolve;
    script.onerror = () => ((qrLoaded = null), reject(new Error('QR failed to load')));
    document.head.append(script);
  }));

async function toggleQr() {
  const box = $('qr');
  if (!box.hidden) return (box.hidden = true);
  try {
    await loadQr();
    const qr = window.qrcode(0, 'M');
    qr.addData(roomLink());
    qr.make();
    box.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    box.hidden = false;
  } catch {
    setRoomMessage("Couldn't make the QR code. Copy the link instead.");
  }
}

async function copy(button, text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    return setRoomMessage("Couldn't copy. Select the code and copy it by hand.");
  }
  const label = button.textContent;
  button.textContent = 'Copied';
  setTimeout(() => (button.textContent = label), 1200);
}

export function initializeOnline() {
  $('make').onclick = makeRoom;
  $('joinBtn').onclick = () => joinRoom($('join').value);
  $('copyCode').onclick = (event) => copy(event.currentTarget, $('code').textContent);
  $('copyLink').onclick = (event) => copy(event.currentTarget, roomLink());
  $('showQr').onclick = toggleQr;
}
