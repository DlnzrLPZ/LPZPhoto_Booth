import { state } from '../core/state.js';

let audio;

// Short beep made in the browser. No sound files.
export function beep(freq = 660, ms = 90) {
  if (!state.effects.has('sound')) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.2, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now + ms / 1000 + 0.02);
  } catch {}
}
