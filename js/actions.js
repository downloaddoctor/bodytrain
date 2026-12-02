/* Click actions, wired through one delegated listener (data-act) */
import { S, UI, save, resetPlan, keyOf, today, best } from './state.js';
import { LADDER } from './data.js';
import { R, cur, enter, startRun } from './engine.js';
import { render } from './views.js';
import { unlock, beep, stopSpeech, freeScreen } from './audio.js';

const go = v => { UI.view = v; UI.fresh = true; window.scrollTo(0, 0); render(); };
const tweak = (key, d, min, max) => { S[key] = Math.min(max, Math.max(min, S[key] + d)); save(); render(); };

const ACT = {
  start: () => startRun(),
  home: () => go('home'),
  plan: () => go('plan'),
  settings: () => go('settings'),
  streak: () => go('streak'),
  pick: el => { UI.sel = el.dataset.v; render(); },
  food: () => { S.cycle = 1 - S.cycle; save(); render(); },
  snd: () => { S.sound = !S.sound; save(); if (S.sound) { unlock(); beep(880, 0.1); } render(); },
  voice: () => { S.voice = !S.voice; save(); if (!S.voice) stopSpeech(); render(); },
  'med-': () => tweak('medMin', -1, 1, 30),
  'med+': () => tweak('medMin', 1, 1, 30),
  'warm-': () => tweak('warmMin', -1, 1, 15),
  'warm+': () => tweak('warmMin', 1, 1, 15),
  log: el => {
    const L = LADDER[+el.dataset.i], k = keyOf(today());
    const o = S.log[k] || (S.log[k] = {});
    o[L.metric] = Math.max(0, (o[L.metric] ?? (best(L.metric) || L.start)) + +el.dataset.d);
    save();
    const out = document.getElementById('lg-' + el.dataset.i);
    if (out) out.textContent = o[L.metric];
  },
  next: () => { unlock(); enter(R.i + 1); },
  prev: () => { unlock(); enter(Math.max(0, R.i - 1)); },
  pause: () => {
    const s = cur();
    if (!s || !s.dur) return;
    if (R.paused) { R.endAt = Date.now() + R.left; R.paused = false; }
    else { R.left = Math.max(0, R.endAt - Date.now()); R.paused = true; }
    render();
  },
  quit: () => {
    if (!confirm('Quit this routine?')) return;
    R.on = false; freeScreen(); stopSpeech();
    go('home');
  },
  again: () => { UI.sel = null; go('home'); },
  reset: () => {
    if (!confirm('Restart the 30-day plan from today? Progress will be cleared.')) return;
    resetPlan(); render();
  }
};

export function bind() {
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (el && ACT[el.dataset.act]) ACT[el.dataset.act](el);
  });
}
