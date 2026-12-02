/* Persistent settings, UI state and date helpers */
const KEY = 'bt:v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };

export const S = Object.assign({ done: {}, sound: true, voice: true, cycle: 0, medMin: 5, warmMin: 3, exSec: 60, level: 'beginner', week: null, custom: null, start: null, log: {} }, load());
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
