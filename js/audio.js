/* Beeps, speech, vibration, screen wake lock */
import { S } from './state.js';

let ac = null;
let wl = null;

export function unlock() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  } catch (e) { /* ignore */ }
}

export function beep(f = 880, d = 0.15, t = 0) {
  if (!S.sound || !ac) return;
  try {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = f;
    o.connect(g); g.connect(ac.destination);
    const n = ac.currentTime + t;
    g.gain.setValueAtTime(0.0001, n);
    g.gain.exponentialRampToValueAtTime(0.4, n + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, n + d);
    o.start(n); o.stop(n + d + 0.02);
  } catch (e) { /* ignore */ }
}

export const tickSnd = () => beep(660, 0.08);
export const goSnd = () => { beep(988, 0.12); beep(1318, 0.25, 0.14); };
export const fanfare = () => [784, 988, 1175, 1568].forEach((f, i) => beep(f, 0.25, i * 0.18));

export function say(t) {
  if (!S.voice || !('speechSynthesis' in window)) return;
  try { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(t)); } catch (e) { /* ignore */ }
}
export const stopSpeech = () => { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } };
export const buzz = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* ignore */ } };

export async function lockScreen() {
  try { if ('wakeLock' in navigator) wl = await navigator.wakeLock.request('screen'); } catch (e) { /* ignore */ }
}
export function freeScreen() {
  try { if (wl) wl.release(); } catch (e) { /* ignore */ }
  wl = null;
}
