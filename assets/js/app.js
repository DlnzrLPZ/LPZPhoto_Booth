import { initializeControls } from './features/controls.js';
import { startCamera } from './features/camera.js';
import { initializePhotos } from './features/photos.js';
import { initializeCheer } from './features/cheer.js';
import { initializeMotion } from './features/motion.js';
import { $, animateChange } from './core/state.js';

const PEER_SCRIPT_URL = 'assets/js/vendor/peerjs.min.js';
let peerScriptPromise;
let onlineFeaturePromise;
let onlineFeature;

function loadPeerJS() {
  if (window.Peer) return Promise.resolve();
  if (peerScriptPromise) return peerScriptPromise;

  peerScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = PEER_SCRIPT_URL;
    script.onload = () => {
      if (window.Peer) resolve();
      else reject(new Error('PeerJS loaded but its browser API was not found.'));
    };
    script.onerror = () => reject(new Error('Failed to load PeerJS.'));
    document.head.append(script);
  }).catch((error) => {
    peerScriptPromise = null;
    throw error;
  });
  return peerScriptPromise;
}

function loadOnlineFeature() {
  if (onlineFeature) return Promise.resolve(onlineFeature);
  if (!onlineFeaturePromise) {
    onlineFeaturePromise = loadPeerJS()
      .then(() => import('./features/online.js'))
      .then((feature) => {
        feature.initializeOnline();
        onlineFeature = feature;
        return feature;
      })
      .catch((error) => {
        onlineFeaturePromise = null;
        throw error;
      });
  }
  return onlineFeaturePromise;
}

function showOnlineLoadError(error) {
  console.error('Failed to load online mode.', error);
  const message = $('roomMsg');
  message.textContent = 'Online mode could not be loaded. Check your connection, then switch modes and try again.';
  animateChange(message);
}

function setOnlineControlsDisabled(disabled) {
  $('make').disabled = disabled;
  $('joinBtn').disabled = disabled;
}

function initializeOnlineMode() {
  if (onlineFeature) return Promise.resolve(onlineFeature);
  setOnlineControlsDisabled(true);
  const message = $('roomMsg');
  message.textContent = 'Loading online mode...';
  animateChange(message);

  return loadOnlineFeature().then((feature) => {
    setOnlineControlsDisabled(false);
    message.textContent = 'Make a room and send the code to a friend, or type the code they sent you.';
    return feature;
  });
}

function handleModeChange(mode) {
  if (mode === 'solo') {
    onlineFeature?.leave();
    return;
  }
  initializeOnlineMode().catch(showOnlineLoadError);
}

const { setMode } = initializeControls({
  onStartCamera: startCamera,
  onModeChange: handleModeChange,
});
initializePhotos();
initializeCheer();
initializeMotion();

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
