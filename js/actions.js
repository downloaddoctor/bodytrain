/* Click actions, wired through one delegated listener (data-act) */
import { S, UI, save, resetPlan, keyOf, today, best, weekKeys } from './state.js';
import { ensure, resetBlock, setLevel, defReps, maxReps, LIB } from './plan.js';
import { suggestion } from './stats.js';
import { toast, toggleMeal, toggleReminder, toggleWater, syncUp, syncDown, pickPhoto, shareCard, checkUpdate, showDemo } from './extras.js';
import { LADDER } from './data.js';
import { R, cur, enter, startRun, startFlex } from './engine.js';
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

export const moveTo = (f, to) => {
  const b = ensure(UI.edit);
  if (f < 0 || to < 0 || f >= b.exercises.length || to >= b.exercises.length) return;
  b.exercises.splice(to, 0, b.exercises.splice(f, 1)[0]);
  save(); render();
};

const bump = (key, el) => {
  const k = keyOf(today()), o = S[key];
  o[k] = Math.max(0, (o[k] || 0) + +el.dataset.d);
  if (key === 'water' && +el.dataset.d > 0 && S.waterRem) S.waterRem.last = Date.now();
  save(); render();
};

const ACT = {
  stats: () => go('stats'),
  fgo: () => { unlock(); startFlex(); },
  wat: el => bump('water', el),
  pro: el => bump('protein', el),
  meal: el => { toggleMeal(+el.dataset.i, undefined, +el.dataset.fi); render(); },
  rpe: el => { S.rpe[keyOf(today())] = +el.dataset.v; save(); render(); },
  share: () => shareCard(),
  photo: () => pickPhoto(ok => { if (ok) render(); else toast('Could not read that photo'); }),
  'photo-del': el => {
    const i = +el.dataset.i, p = S.photos.splice(i, 1)[0];
    if (!p) return;
    save(); render();
    toast('Photo deleted', () => { S.photos.splice(i, 0, p); save(); render(); });
  },
  dl: () => { S.deload = S.deload === false; save(); render(); },
  rem: () => { toggleReminder().then(render); },
  'sync-up': () => { if (!S.sync.url) return toast('Set an endpoint URL first'); syncUp().then(ok => toast(ok ? 'Uploaded' : 'Upload failed')); },
  'sync-dn': () => { if (!S.sync.url) return toast('Set an endpoint URL first'); syncDown().then(ok => { toast(ok ? 'Downloaded and restored' : 'Download failed'); if (ok) render(); }); },
  autoprog: () => {
    const d = suggestion().dir;
    if (!d) return;
    ['A', 'B', 'C'].forEach(k => ensure(k).exercises.forEach(e => {
      const L = LIB[e.name];
      if (!L || !L.has) return;
      const c = e.reps > 0 ? e.reps : defReps(e.name);
      e.reps = Math.min(maxReps(e.name), Math.max(1, c + d * (L.unit === 'sec hold' ? 2 : 1)));
    }));
    save(); toast(d > 0 ? 'Reps increased' : 'Reps reduced'); render();
  },
  'rest-': () => tweak('restSec', -5, 0, 60),
  'rest+': () => tweak('restSec', 5, 0, 60),
  'cool-': () => tweak('coolMin', -1, 1, 30),
  'cool+': () => tweak('coolMin', 1, 1, 30),
  'fresh-': () => tweak('freshMin', -5, 5, 90),
  'fresh+': () => tweak('freshMin', 5, 5, 90),
  'eat-': () => tweak('eatMin', -5, 5, 90),
  'eat+': () => tweak('eatMin', 5, 5, 90),
  wrem: () => { toggleWater().then(render); },
  'wev-': () => { S.waterRem.every = Math.max(15, S.waterRem.every - 15); save(); render(); },
  'wev+': () => { S.waterRem.every = Math.min(180, S.waterRem.every + 15); save(); render(); },
  start: () => startRun(),
  'chkupd': () => checkUpdate(),
  demo: el => showDemo(el.dataset.kind, el.dataset.name, el.dataset.target),
  home: () => go('home'),
  plan: () => go('plan'),
  settings: () => go('settings'),
  streak: () => { UI.month = 0; go('streak'); },
  'cal-': () => { UI.month--; render(); },
  'cal+': () => { UI.month++; render(); },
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
    const i = +el.dataset.i, e = b.exercises.splice(i, 1)[0];
    save(); render();
    if (e) toast('Exercise removed', () => { ensure(UI.edit).exercises.splice(i, 0, e); save(); render(); });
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
  backup: () => { S.lastBackup = keyOf(today()); save(); downloadBackup(); render(); },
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
