/* Persistent settings, UI state and date helpers */
const KEY = 'bt:v1';
export const extraDefaults = () => ({ restSec: 10, deload: true, vol: {}, rpe: {}, body: {}, photos: [], water: {}, protein: {}, eaten: {}, remind: { on: false, time: '07:00', last: '' }, sync: { url: '' }, lastBackup: '', coolMin: 5, freshMin: 20, eatMin: 20, waterRem: { on: false, every: 60, last: 0 } });
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };

export const S = Object.assign({ done: {}, sound: true, voice: true, cycle: 0, medMin: 5, warmMin: 3, exSec: 60, level: 'beginner', week: null, custom: null, start: null, log: {} }, extraDefaults(), load());
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };

/* transient UI state: view, picked block, entrance-animation flag, last progress % */
export const UI = { view: 'home', sel: null, fresh: true, prevPct: 0, month: 0, edit: 'A' };

export const pad = n => String(n).padStart(2, '0');
export const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayNo = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const today = () => new Date();
if (!S.start) { S.start = keyOf(today()); save(); }

export const startNo = () => { const [y, m, d] = S.start.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); };
export const dayN = () => Math.max(1, dayNo(today()) - startNo() + 1);
export const weekN = () => Math.ceil(dayN() / 7);
export const foodDay = (off = 0) => (((dayNo(today()) + off + S.cycle) % 2) + 2) % 2;
const DEF_WEEK = ['A', 'B', 'C', 'A', 'B', 'C', 'R'];
export const weekKeys = () => (Array.isArray(S.week) && S.week.length === 7 && S.week.every(k => DEF_WEEK.includes(k) || k === 'R') ? S.week.slice() : DEF_WEEK.slice());
export const kindOf = d => weekKeys()[(d.getDay() + 6) % 7];
export const weekTotal = () => Math.max(1, weekKeys().filter(k => k !== 'R').length);
export const dayKey = (off = 0) => {
  const d = today();
  d.setDate(d.getDate() + off);
  return kindOf(d);
};

export function streak() {
  let n = 0;
  const d = today();
  if (!S.done[keyOf(d)]) d.setDate(d.getDate() - 1);
  for (let i = 0; i < 400; i++) {
    if (S.done[keyOf(d)]) n++;
    else if (kindOf(d) !== 'R') break;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const fmt = sec => `${Math.floor(sec / 60)}:${pad(sec % 60)}`;

/* every 5th week is a lighter deload week */
export const isDeload = () => S.deload !== false && weekN() % 5 === 0;

/* longest run of trained days; rest days never break it */
export function bestStreak() {
  const ks = Object.keys(S.done).filter(k => S.done[k]).sort();
  if (!ks.length) return 0;
  const [y, m, dd] = ks[0].split('-').map(Number);
  const d = new Date(y, m - 1, dd), end = today();
  let run = 0, top = 0;
  while (d <= end) {
    if (S.done[keyOf(d)]) { run++; top = Math.max(top, run); }
    else if (kindOf(d) !== 'R') run = 0;
    d.setDate(d.getDate() + 1);
  }
  return top;
}
export const resetPlan = () => { S.done = {}; S.log = {}; S.start = keyOf(today()); save(); };

/* personal best per metric (from logged sessions) and sessions finished since Monday */
export const best = m => Math.max(0, ...Object.values(S.log).map(o => o[m] || 0));
export const weekCount = () => {
  const d = today();
  let n = 0;
  for (let i = 0, back = (d.getDay() + 6) % 7; i <= back; i++) {
    if (S.done[keyOf(d)]) n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
};
