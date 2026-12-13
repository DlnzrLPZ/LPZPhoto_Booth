import { $, animateChange, press, session } from '../core/state.js';
import { run } from './photos.js';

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
  ['code', 'copyCode', 'copyLink'].forEach((id) => ($(id).hidden = !code));
}

function leave() {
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
  connection.on('open', () => setRoomMessage('Connected. Either of you can press Take 4 photos.'));
  connection.on('data', (message) => {
    if (message.type === 'start') run(message.timer);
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
  session.peer.on('connection', setConnection);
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

function joinRoom(code) {
  if (!session.stream) return setRoomMessage('Allow your camera first, then join a room.');
  leave();
  const id = PREFIX + code.trim().toUpperCase();
  session.peer = newPeer();
  listen();
  session.peer.on('open', () => {
    setConnection(session.peer.connect(id));
    trackMediaCall(session.peer.call(id, session.stream)).on('stream', showRemote);
    setRoomMessage('Connecting...');
  });
}

function setMode(mode) {
  press($('modes'), $('modes').querySelector(`[data-mode="${mode}"]`));
  $('room').hidden = mode !== 'online';
  if (mode === 'solo') leave();
}

export function initializeOnline() {
  $('modes').onclick = (event) => event.target.dataset.mode && setMode(event.target.dataset.mode);
  $('make').onclick = makeRoom;
  $('joinBtn').onclick = () => joinRoom($('join').value);
  $('copyCode').onclick = () => navigator.clipboard.writeText($('code').textContent);
  $('copyLink').onclick = () =>
    navigator.clipboard.writeText(`${location.origin}${location.pathname}?room=${$('code').textContent}`);

  const roomCode = new URLSearchParams(location.search).get('room');
  if (!roomCode) return null;
  return () => {
    setMode('online');
    $('join').value = roomCode;
    joinRoom(roomCode);
  };
}
