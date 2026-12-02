/* Routine engine: stage list, timers, transitions (no markup here) */
import { S, UI, keyOf, today, dayKey, save } from './state.js';
import { WARM } from './data.js';
import { block, LIB } from './plan.js';
import { autoSync, waterAfterTraining } from './extras.js';
import { parse, adapt } from './coach.js';
import { unlock, beep, tickSnd, goSnd, fanfare, say, buzz, lockScreen, freeScreen } from './audio.js';

export const R = { on: false, stages: [], i: 0, key: 'A', endAt: 0, left: 0, paused: false, sec: null, cue: -1, t0: 0 };
export const hooks = { render: () => { } };

export const cur = () => R.stages[R.i];
export const leftNow = () => (R.paused ? R.left : Math.max(0, R.endAt - Date.now()));

export function buildStages(k) {
  const m = block(k), st = [];
  st.push({ k: 'wake', title: 'Wake up', desc: 'Drink 1 full glass of water before anything else.', icon: 'droplet', manual: true, cta: 'I drank my water' });
  st.push({ k: 'med', title: 'Meditation', desc: 'Sit tall, eyes closed. Slow breath in through the nose, out through the mouth.', icon: 'brain', dur: S.medMin * 60 });
  if (k === 'R') {
    st.push({ k: 'rest', title: 'Rest day', desc: 'No training today. Walk, stretch lightly, sleep 7+ hours.', icon: 'moon', manual: true, cta: 'Got it' });
  } else {
    st.push({ k: 'warm', title: 'Warm-up', desc: WARM[0], icon: 'activity', dur: S.warmMin * 60 });
    st.push({ k: 'ready', title: 'Get in position', desc: 'First up: ' + m.exercises[0].name, icon: 'flame', dur: 15, pose: m.exercises[0].icon });
    const xs = m.exercises.map(adapt);
    xs.forEach((ex, j) => {
      if (j > 0 && S.restSec > 0 && !/^rest/i.test(ex.name) && !/^rest/i.test(xs[j - 1].name)) st.push({ k: 'brk', title: 'Rest', desc: 'Shake out. Next: ' + ex.name, icon: 'rest', pose: 'rest', dur: S.restSec });
      st.push({ k: 'ex', title: ex.name, desc: ex.note, target: ex.target, pose: ex.icon, plan: parse(ex), dur: S.exSec || 60, min: ex.min, fin: /^finisher/i.test(ex.name) });
    });
  }
  if (k !== 'R') {
    st.push({ k: 'cool', title: 'Rest and cool down', desc: 'Sit or lie down, breathe slowly and sip water. Let your heart rate settle before anything else.', icon: 'moon', pose: 'rest', dur: S.coolMin * 60 });
    st.push({ k: 'fresh', title: 'Brush, bathe, freshen up', desc: 'Brush your teeth, take a bath or shower, put on clean clothes.', icon: 'droplet', dur: S.freshMin * 60 });
  }
  st.push({ k: 'eat', title: 'Breakfast', desc: 'Sit down and eat slowly. Protein first.', icon: 'utensils', dur: S.eatMin * 60 });
  return st;
}

export function startRun() {
  unlock();
  R.key = UI.sel || dayKey();
  R.stages = buildStages(R.key);
  R.on = true;
  UI.view = 'run';
  UI.prevPct = 0;
  lockScreen();
  window.scrollTo(0, 0);
  enter(0);
}

/* base = previous stage end time, so chained stages never accumulate delay */
export function enter(i, base) {
  const s = R.stages[i];
  if (!s) { finish(); return; }
  R.i = i; R.paused = false; R.sec = null; R.cue = -1; R.t0 = performance.now();
  if (s.dur) {
    const b = base && Date.now() - base < 1500 ? base : Date.now();
    R.endAt = b + s.dur * 1000;
    R.left = Math.max(0, R.endAt - Date.now());
  }
  if (s.k === 'ex') {
    goSnd(); buzz(200);
    say((s.fin ? 'Finisher. ' : '') + s.title + '. ' + s.target);
  } else {
    beep(s.k === 'med' ? 528 : 740, s.k === 'med' ? 0.9 : 0.2);
    say(s.k === 'ready' ? 'Get in position. ' + s.desc : s.title);
    if (s.k === 'cool') waterAfterTraining();
  }
  UI.fresh = true;
  hooks.render();
}

const GROUP = n => (/push|dip/i.test(n) ? 'push' : /row|hang|superman|pull|reverse plank/i.test(n) ? 'pull' : /squat|lunge|bridge|calf/i.test(n) ? 'legs' : 'core');

/* reps + hold seconds per muscle group for this run */
function volume() {
  const v = { push: 0, pull: 0, legs: 0, core: 0, min: 0 };
  R.stages.forEach(s => {
    if (!s.dur) return;
    v.min += s.dur / 60;
    if (s.k !== 'ex' || !s.plan) return;
    const p = s.plan, u = p.type === 'reps' ? p.reps * p.sides : p.type === 'hold' ? p.hold * p.sets : 0;
    v[GROUP(s.title)] += u;
  });
  v.min = Math.round(v.min);
  return v;
}

export function finish() {
  R.on = false;
  freeScreen();
  const k = keyOf(today());
  S.done[k] = true;
  if (R.stages.length) S.vol[k] = volume();
  save();
  autoSync();
  UI.view = 'done';
  UI.fresh = true;
  fanfare(); buzz([200, 100, 200]);
  say('Great work. Routine complete.');
  window.scrollTo(0, 0);
  hooks.render();
}

function cueUpdate(s) {
  if (s.k !== 'warm') return;
  const idx = Math.min(3, Math.floor((1 - R.left / (s.dur * 1000)) * 4));
  if (idx === R.cue) return;
  const first = R.cue === -1;
  R.cue = idx;
  const c = document.getElementById('cue');
  if (c) c.textContent = WARM[idx];
  if (!first) { say(WARM[idx]); beep(660, 0.12); }
}

/* logic tick (setInterval, keeps working with the screen dimmed) */
export function tick() {
  if (!R.on || R.paused) return;
  const s = cur();
  if (!s || !s.dur) return;
  R.left = Math.max(0, R.endAt - Date.now());
  const sec = Math.ceil(R.left / 1000);
  if (sec !== R.sec) {
    R.sec = sec;
    if (sec > 0 && sec <= 3 && (s.k === 'ex' || s.k === 'ready' || s.k === 'brk')) tickSnd();
    if (s.k === 'ex' && sec === Math.floor(s.dur / 2)) beep(520, 0.1);
    cueUpdate(s);
  }
  if (R.left <= 0) enter(R.i + 1, R.endAt);
}
