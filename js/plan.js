/* Plan: fixed exercise library; users pick exercises per block and set only the reps */
import { S, save, weekKeys } from './state.js';
import { BLOCKS, META, WEEK } from './data.js';

const NOREP = /failure|possible|max/i;

/* LIB[name] = default exercise; has = takes a number; n = default number; unit = label next to the number */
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

/* resolved block: default exercises, or the user's picks with their own reps */
export function block(k) {
  if (!META[k] || k === 'R') return META[k] || META.R;
  const c = S.custom && S.custom[k];
  if (!ok(c)) {
    return Object.assign({}, META[k], {
      exercises: META[k].exercises.map(e => Object.assign({}, e, { reps: LIB[e.name].has ? LIB[e.name].n : null, unit: LIB[e.name].unit }))
    });
  }
  const ex = c.exercises.filter(e => e && LIB[e.name]).map((e, i) => {
    const L = LIB[e.name], r = L.has && +e.reps > 0 ? Math.min(99, Math.round(+e.reps)) : null;
    return { min: i + 1, name: L.name, target: tgt(L, r), note: L.note, icon: L.icon, fixed: r != null, reps: L.has ? (r == null ? L.n : r) : null, unit: L.unit };
  });
  return Object.assign({}, META[k], { exercises: ex });
}

export const planBlocks = () => ['A', 'B', 'C'].map(block);
export const weekPlan = () => WEEK.map((w, i) => ({ d: w.d, k: weekKeys()[i] }));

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
