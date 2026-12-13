import { initializeControls } from './features/controls.js';
import { startCamera, switchCamera } from './features/camera.js';
import { initializeOnline } from './features/online.js';
import { initializePhotos } from './features/photos.js';

initializeControls({ onSwitchCamera: switchCamera, onStartCamera: startCamera });
initializePhotos();
const joinSharedRoom = initializeOnline();

startCamera().then(() => joinSharedRoom?.());
