/* Plan: fixed exercise library; users pick exercises per block, set reps by hand or by level */
import { S, save, weekKeys } from './state.js';
import { BLOCKS, META, WEEK } from './data.js';

const NOREP = /failure|possible|max/i;

/* level = real-world rep/hold standards per exercise (REAL), capped so reps still fit the exercise time; choosing a level also sets the time per exercise (sec) */
export const LEVELS = [
  { key: 'beginner', label: 'Beginner', m: 1, sec: 60 },
  { key: 'medium', label: 'Medium', m: 1.5, sec: 90 },
  { key: 'expert', label: 'Expert', m: 2.2, sec: 120 },
  { key: 'elite', label: 'Elite', m: 3, sec: 150 }
];
export const level = () => LEVELS.find(l => l.key === S.level) || LEVELS[0];

/* real-world numbers per exercise: [beginner, medium, expert, elite]; reps (or per side) or hold seconds per set */
const REAL = {
  'Push-Ups': [5, 15, 25, 40],
  'Knee Push-Ups': [8, 15, 25, 35],
  'Wall Pike Push-Ups': [5, 10, 15, 25],
  'Chair Dips': [6, 12, 20, 30],
  'Plank (knees OK)': [15, 25, 35, 45],
  'Hollow-Body Tuck': [10, 20, 30, 40],
  'Side Plank — Left': [10, 20, 30, 40],
  'Side Plank — Right': [10, 20, 30, 40],
  'Inverted Rows': [4, 10, 15, 20],
  'Inverted Rows (harder)': [3, 8, 12, 16],
  'Dead Hang': [10, 25, 35, 45],
  'Towel Hang': [8, 15, 25, 35],
  'Single-Arm Chair Rows': [5, 10, 15, 20],
  'Superman Hold': [10, 20, 30, 40],
  'Isometric Pull Hold': [8, 15, 25, 35],
  'Reverse Plank Hold': [10, 20, 30, 40],
  'Bodyweight Squats': [12, 25, 35, 45],
  'Slow Squats': [8, 15, 20, 25],
  'Bulgarian Split Squat — L': [5, 10, 15, 20],
  'Bulgarian Split Squat — R': [5, 10, 15, 20],
  'Stationary Lunges': [6, 12, 18, 24],
  'Glute Bridges': [12, 20, 30, 40],
  'Single-Leg Glute Bridge — L': [6, 12, 18, 25],
  'Single-Leg Glute Bridge — R': [6, 12, 18, 25],
  'Calf Raises': [15, 25, 35, 45]
};

/* LIB[name] = default exercise; has = takes a number; n = default number; unit = label next to the number; key = origin block (icon colour) */
export const LIB = {};
BLOCKS.forEach(b => b.exercises.forEach(e => {
  if (LIB[e.name]) return;
  const m = e.target.match(/(\d+)(?:–(\d+))?/), has = !!m && !NOREP.test(e.target);
  LIB[e.name] = {
    name: e.name, key: b.key, icon: e.icon, note: e.note, target: e.target, has, n: has ? +(m[2] || m[1]) : 0,
    unit: /s\s*×/.test(e.target) ? 'sec hold' : /per (arm|leg)/i.test(e.target) ? 'per side' : 'reps'
  };
}));

const tgt = (L, r) => (L.has && r != null ? L.target.replace(/\d+(?:–\d+)?/, r) : L.target);
const ok = c => !!c && Array.isArray(c.exercises) && c.exercises.some(e => e && LIB[e.name]);

/* level default for an exercise: REAL value, else default × multiplier; never more than fits in S.exSec */
function scale(L) {
  if (!L.has) return null;
  const m = level().m, rl = REAL[L.name];
  const t = S.exSec || 60;
  const cap = L.unit === 'sec hold'
    ? Math.max(3, Math.floor((t - 3) / 3) - 2)
    : Math.max(3, Math.floor(Math.floor((t - 5) / 3) / (L.unit === 'per side' ? 2 : 1)));
  return Math.max(1, Math.min(cap, rl ? rl[LEVELS.indexOf(level())] : Math.round(L.n * m)));
}
export const defReps = name => { const L = LIB[name]; return L && L.has ? scale(L) : null; };

const mk = (L, i, r) => {
  const n = r == null ? scale(L) : r;
  return { min: i + 1, name: L.name, target: tgt(L, n), note: L.note, icon: L.icon, fixed: r != null, reps: L.has ? n : null, unit: L.unit };
};

/* resolved block: default exercises or the user's picks; reps = user's own number, else the level's */
export function block(k) {
  if (!META[k] || k === 'R') return META[k] || META.R;
  const c = S.custom && S.custom[k];
  const list = ok(c)
    ? c.exercises.filter(e => e && LIB[e.name]).map((e, i) => { const L = LIB[e.name]; return mk(L, i, L.has && +e.reps > 0 ? Math.min(99, Math.round(+e.reps)) : null); })
    : META[k].exercises.map((e, i) => mk(LIB[e.name], i, null));
  return Object.assign({}, META[k], { exercises: list });
}

export const planBlocks = () => ['A', 'B', 'C'].map(block);
export const weekPlan = () => WEEK.map((w, i) => ({ d: w.d, k: weekKeys()[i] }));

/* choosing a level resets every exercise to that level's reps and sets S.exSec to the level's time */
export function setLevel(key) {
  if (!LEVELS.some(l => l.key === key)) return;
  S.level = key;
  S.exSec = level().sec;
  if (S.custom) Object.keys(S.custom).forEach(k => { const c = S.custom[k]; if (c && Array.isArray(c.exercises)) c.exercises.forEach(e => { if (e) delete e.reps; }); });
  save();
}

/* first edit copies the default exercise list into S.custom; returns the raw editable block */
export function ensure(k) {
  S.custom = S.custom || {};
  if (!ok(S.custom[k])) S.custom[k] = { exercises: META[k].exercises.map(e => ({ name: e.name })) };
  else S.custom[k].exercises = S.custom[k].exercises.filter(e => e && LIB[e.name]);
  return S.custom[k];
}

export function resetBlock(k) {
  if (S.custom) {
    delete S.custom[k];
    if (!Object.keys(S.custom).length) S.custom = null;
  }
  save();
}
