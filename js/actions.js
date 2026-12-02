/* Click actions, wired through one delegated listener (data-act) */
import { S, UI, save, resetPlan, keyOf, today, best, weekKeys } from './state.js';
import { ensure, resetBlock, setLevel, defReps, LIB } from './plan.js';
import { LADDER } from './data.js';
import { R, cur, enter, startRun } from './engine.js';
import { render } from './views.js';
import { unlock, beep, stopSpeech, freeScreen } from './audio.js';
import { downloadBackup, pickBackup } from './backup.js';

const go = v => { UI.view = v; UI.fresh = true; window.scrollTo(0, 0); render(); };
const tweak = (key, d, min, max) => { S[key] = Math.min(max, Math.max(min, S[key] + d)); save(); render(); };

const mv = (i, d) => {
  const b = ensure(UI.edit), j = i + d;
  if (j < 0 || j >= b.exercises.length) return;
  [b.exercises[i], b.exercises[j]] = [b.exercises[j], b.exercises[i]];
  save(); render();
};

const ACT = {
  start: () => startRun(),
  home: () => go('home'),
  plan: () => go('plan'),
  settings: () => go('settings'),
  streak: () => { UI.month = 0; go('streak'); },
  'cal-': () => { UI.month--; render(); },
  'cal+': () => { UI.month++; render(); },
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
  lvl: el => { setLevel(el.dataset.v); render(); },
  edit: () => { UI.edit = UI.edit || 'A'; go('edit'); },
  eb: el => { UI.edit = el.dataset.v; render(); },
  day: el => {
    const w = weekKeys(), i = +el.dataset.i;
    w[i] = { A: 'B', B: 'C', C: 'R', R: 'A' }[w[i]] || 'A';
    S.week = w; save(); UI.sel = null; render();
  },
  'sec-': () => tweak('exSec', -5, 15, 180),
  'sec+': () => tweak('exSec', 5, 15, 180),
  'ex-add': el => {
    const n = Object.keys(LIB)[+el.dataset.n];
    if (!n) return;
    ensure(UI.edit).exercises.push({ name: n });
    save(); render();
  },
  'ex-del': el => {
    const b = ensure(UI.edit);
    if (b.exercises.length < 2) return;
    b.exercises.splice(+el.dataset.i, 1);
    save(); render();
  },
  'ex-r': el => {
    const e = ensure(UI.edit).exercises[+el.dataset.i];
    if (!e || !LIB[e.name]) return;
    e.reps = Math.min(99, Math.max(1, (e.reps > 0 ? e.reps : defReps(e.name)) + +el.dataset.d));
    save(); render();
  },
  'ex-up': el => mv(+el.dataset.i, -1),
  'ex-dn': el => mv(+el.dataset.i, 1),
  'blk-reset': () => {
    if (!confirm('Reset block ' + UI.edit + ' to the default exercises?')) return;
    resetBlock(UI.edit); render();
  },
  backup: () => downloadBackup(),
  restore: () => pickBackup(ok => { if (ok) { alert('Backup restored'); render(); } else alert('Invalid backup file'); }),
  reset: () => {
    if (!confirm('Restart the plan from today? Progress will be cleared.')) return;
    resetPlan(); render();
  }
};

export function bind() {
  document.addEventListener('change', e => {
    const el = e.target.closest && e.target.closest('[data-f]');
    if (!el) return;
    const ex = ensure(UI.edit).exercises[+el.dataset.i];
    if (!ex || el.dataset.f !== 'reps') return;
    ex.reps = Math.min(99, Math.max(1, Math.round(+el.value) || 1));
    el.value = ex.reps;
    save();
  });
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (el && ACT[el.dataset.act]) ACT[el.dataset.act](el);
  });
}
