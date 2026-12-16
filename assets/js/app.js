import { initializeControls } from './features/controls.js';
import { startCamera, switchCamera } from './features/camera.js';
import { initializePhotos } from './features/photos.js';
import { initializeCheer } from './features/cheer.js';
import { $, loadScript, say } from './core/state.js';

let onlineFeature;
let onlineLoading;

const loadOnlineFeature = () =>
  (onlineLoading ||= loadScript('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js')
    .then(() => window.Peer || Promise.reject(new Error('PeerJS loaded but its browser API was not found.')))
    .then(() => import('./features/online.js'))
    .then((feature) => {
      feature.initializeOnline();
      return (onlineFeature = feature);
    })
    .catch((error) => {
      onlineLoading = null;
      throw error;
    }));

function showOnlineLoadError(error) {
  console.error('Failed to load online mode.', error);
  say('roomMsg', 'Online mode could not be loaded. Check your connection, then switch modes and try again.');
}

function initializeOnlineMode() {
  if (onlineFeature) return Promise.resolve(onlineFeature);
  $('make').disabled = $('joinBtn').disabled = true;
  say('roomMsg', 'Loading online mode...');
  return loadOnlineFeature().then((feature) => {
    $('make').disabled = $('joinBtn').disabled = false;
    say('roomMsg', 'Make a room and send the code to a friend, or type the code they sent you.');
    return feature;
  });
}

const { setMode } = initializeControls({
  onSwitchCamera: switchCamera,
  onStartCamera: startCamera,
  onModeChange: (mode) => (mode === 'solo' ? onlineFeature?.leave() : initializeOnlineMode().catch(showOnlineLoadError)),
});
initializePhotos();
initializeCheer();

const roomCode = new URLSearchParams(location.search).get('room');
const cameraReady = startCamera();
if (roomCode) {
  setMode('online', false);
  initializeOnlineMode()
    .then((feature) => cameraReady.then(() => {
      $('join').value = roomCode;
      feature.joinRoom(roomCode);
    }))
    .catch(showOnlineLoadError);
}

document.documentElement.dataset.appReady = 'true';
window.dispatchEvent(new Event('booth:ready'));
