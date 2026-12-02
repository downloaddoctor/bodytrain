/* Statistics screen content: records, charts, summaries, heatmap, volume, readiness, badges, body log */
import { S, keyOf, today, streak, bestStreak, weekCount, weekTotal, kindOf, best } from './state.js';
import { LADDER } from './data.js';
import { I } from './icons.js';
import { LEVELS, level, defReps } from './plan.js';

const keys = o => Object.keys(o || {}).sort();
const dateFrom = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const back = n => { const d = today(); d.setDate(d.getDate() - n); return d; };
const total = () => Object.values(S.done).filter(Boolean).length;
const card = (title, inner) => `<section class='mt-4 rounded-2xl border border-white/10 bg-white/5 p-4'><h3 class='mb-3 text-sm font-bold uppercase tracking-wider text-slate-400'>${title}</h3>${inner}</section>`;
const tile = (v, label) => `<div class='rounded-xl bg-white/5 px-2 py-3 text-center'><p class='text-xl font-extrabold tabular-nums'>${v}</p><p class='text-xs text-slate-400'>${label}</p></div>`;
const metricPts = m => keys(S.log).filter(k => S.log[k][m] != null).map(k => ({ k, v: S.log[k][m] }));

/* sessions, minutes and volume (reps + hold seconds) over the last n days */
export function sumVol(days) {
  const from = keyOf(back(days - 1)), t = { n: 0, min: 0, units: 0 };
  Object.keys(S.done).forEach(k => {
    if (!S.done[k] || k < from) return;
    t.n++;
    const v = S.vol[k];
    if (v) { t.min += v.min || 0; t.units += (v.push || 0) + (v.pull || 0) + (v.legs || 0) + (v.core || 0); }
  });
  return t;
}

function chart(pts, color) {
  if (pts.length < 2) return `<p class='py-5 text-center text-xs text-slate-500'>${pts.length ? 'Log one more day to see the line' : 'Nothing logged yet'}</p>`;
  const W = 300, H = 90, P = 8;
  const vs = pts.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs), r = hi - lo || 1;
  const xy = pts.map((p, i) => [P + (i / (pts.length - 1)) * (W - 2 * P), H - P - ((p.v - lo) / r) * (H - 2 * P)]);
  const line = xy.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  const dots = xy.map(q => `<circle cx='${q[0].toFixed(1)}' cy='${q[1].toFixed(1)}' r='3' fill='${color}'/>`).join('');
  return `<svg viewBox='0 0 ${W} ${H}' class='w-full'><polyline fill='none' stroke='${color}' stroke-width='2.5' stroke-linejoin='round' points='${line}'/>${dots}</svg><div class='flex justify-between text-[10px] text-slate-500'><span>${pts[0].k.slice(5)}</span><span>${lo} to ${hi}</span><span>${pts[pts.length - 1].k.slice(5)}</span></div>`;
}

function streakStats() {
  const tk = keyOf(today()), d = dateFrom(S.start);
  let due = 0;
  while (keyOf(d) < tk) { if (kindOf(d) !== 'R') due++; d.setDate(d.getDate() + 1); }
  const past = Object.keys(S.done).filter(k => S.done[k] && k < tk).length;
  const rate = due ? Math.min(100, Math.round((past / due) * 100)) : 0;
  return `<div class='grid grid-cols-4 gap-2'>${tile(streak(), 'current')}${tile(bestStreak(), 'longest')}${tile(rate + '%', 'completion')}${tile(weekCount() + '/' + weekTotal(), 'this week')}</div>`;
}

function heat() {
  const d0 = today();
  d0.setDate(d0.getDate() - ((d0.getDay() + 6) % 7) - 19 * 7);
  const tk = keyOf(today()), cells = [];
  for (let i = 0; i < 140; i++) {
    const d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i), k = keyOf(d);
    const cls = k > tk ? 'bg-transparent' : S.done[k] ? 'bg-emerald-500' : k < S.start ? 'bg-white/5' : kindOf(d) === 'R' ? 'bg-white/10' : 'bg-rose-500/30';
    cells.push(`<span class='aspect-square rounded-sm ${cls}'></span>`);
  }
  return `<div class='grid grid-flow-col grid-rows-7 gap-1' style='grid-template-columns:repeat(20,1fr)'>${cells.join('')}</div><div class='mt-3 flex flex-wrap gap-3 text-[10px] text-slate-400'><span><i class='mr-1 inline-block h-2 w-2 rounded-sm bg-emerald-500'></i>trained</span><span><i class='mr-1 inline-block h-2 w-2 rounded-sm bg-rose-500/30'></i>missed</span><span><i class='mr-1 inline-block h-2 w-2 rounded-sm bg-white/10'></i>rest day</span></div>`;
}

function records() {
  return LADDER.map(L => {
    const pts = metricPts(L.metric);
    if (!pts.length) return `<div class='flex items-center justify-between py-2 text-sm'><span>${L.metric}</span><span class='text-slate-500'>no log yet</span></div>`;
    const top = Math.max(...pts.map(p => p.v)), at = pts.find(p => p.v === top).k, first = pts[0].v;
    const gain = first > 0 ? Math.round(((top - first) / first) * 100) : 0;
    return `<div class='flex items-center justify-between py-2'><div><p class='text-sm font-semibold'>${L.metric}</p><p class='text-xs text-slate-400'>set on ${at}</p></div><div class='text-right'><p class='text-xl font-extrabold tabular-nums'>${top} <span class='text-xs font-semibold text-slate-400'>${L.unit}</span></p><p class='text-xs font-bold ${gain > 0 ? 'text-emerald-400' : 'text-slate-500'}'>${gain > 0 ? '+' : ''}${gain}% since start</p></div></div>`;
  }).join('');
}

function summary() {
  return [['Last 7 days', 7], ['Last 30 days', 30]].map(a => {
    const t = sumVol(a[1]);
    return `<p class='mb-2 mt-3 text-xs font-bold text-slate-300 first:mt-0'>${a[0]}</p><div class='grid grid-cols-3 gap-2'>${tile(t.n, 'sessions')}${tile(t.min, 'minutes')}${tile(t.units, 'reps + hold sec')}</div>`;
  }).join('');
}

const GROUPS = [['push', 'Push', '#fb7185'], ['pull', 'Pull', '#38bdf8'], ['legs', 'Legs', '#34d399'], ['core', 'Core', '#fbbf24']];
function volume() {
  const from = keyOf(back(29)), t = { push: 0, pull: 0, legs: 0, core: 0 };
  Object.keys(S.vol).forEach(k => { if (k >= from) GROUPS.forEach(g => { t[g[0]] += S.vol[k][g[0]] || 0; }); });
  if (!GROUPS.some(g => t[g[0]])) return `<p class='py-3 text-center text-xs text-slate-500'>Finish a routine to start tracking volume</p>`;
  const max = Math.max(1, ...GROUPS.map(g => t[g[0]]));
  return GROUPS.map(g => `<div class='mb-2'><div class='flex justify-between text-xs'><span class='font-semibold'>${g[1]}</span><span class='text-slate-400'>${t[g[0]]}</span></div><div class='h-2 rounded-full bg-white/10'><div class='h-2 rounded-full' style='width:${Math.round((t[g[0]] / max) * 100)}%;background:${g[2]}'></div></div></div>`).join('') + `<p class='mt-2 text-xs text-slate-500'>Reps plus hold seconds per muscle group. Keep the four bars balanced.</p>`;
}

function readyHtml() {
  const next = LEVELS[LEVELS.indexOf(level()) + 1];
  if (!next) return `<p class='text-sm text-slate-300'>You are on the top level. Add advanced moves (archer, pistol, one-arm) in Customize plan.</p>`;
  const rp = keys(S.rpe).slice(-3).map(k => S.rpe[k]);
  const easy = rp.length === 3 && rp.reduce((a, b) => a + b, 0) / 3 <= 6;
  const REF = { 'Push-Ups': 'Push-Ups', 'Plank Hold': 'Plank (knees OK)', Squats: 'Bodyweight Squats' };
  const goals = LADDER.map(L => { const g = defReps(REF[L.metric]), b = best(L.metric); return { m: L.metric, g, b, ok: b >= g }; });
  const ready = easy || (total() >= 3 && goals.every(x => x.ok));
  const rows = goals.map(x => `<div class='flex justify-between py-1 text-sm'><span>${x.m}</span><span class='font-bold ${x.ok ? 'text-emerald-400' : 'text-slate-300'}'>${x.b || '–'} / ${x.g}</span></div>`).join('');
  const msg = ready ? 'You hit the ' + level().label + ' targets. Ready for ' + next.label + '?' : 'Reach every ' + level().label + ' target (or rate 3 sessions at 6 or easier) to unlock ' + next.label + '.';
  return rows + `<p class='mt-2 text-sm ${ready ? 'font-semibold text-emerald-300' : 'text-slate-400'}'>${msg}</p>` + (ready ? `<button data-act='lvl' data-v='${next.key}' class='mt-3 w-full rounded-xl bg-indigo-500 py-3 text-sm font-bold text-white'>Switch to ${next.label}</button>` : '');
}

/* auto-progression from the effort rating: dir +1 add reps, -1 drop reps, 0 keep */
export function suggestion() {
  const r = keys(S.rpe).slice(-3).map(k => S.rpe[k]);
  if (r.length < 2) return { dir: 0, text: 'Rate your effort (1 to 10) after two sessions and you will get a progression suggestion here.' };
  const avg = r.reduce((a, b) => a + b, 0) / r.length;
  if (avg <= 6.5) return { dir: 1, text: 'Average effort ' + avg.toFixed(1) + '/10 is too easy. Add 1 rep (2s on holds) to every exercise.' };
  if (avg >= 9) return { dir: -1, text: 'Average effort ' + avg.toFixed(1) + '/10 is very hard. Drop 1 rep (2s on holds) and recover.' };
  return { dir: 0, text: 'Average effort ' + avg.toFixed(1) + '/10 is in the growth zone. Keep the plan as it is.' };
}

function progHtml() {
  const s = suggestion();
  return `<p class='text-sm text-slate-300'>${s.text}</p>` + (s.dir ? `<button data-act='autoprog' class='mt-3 w-full rounded-xl bg-indigo-500 py-3 text-sm font-bold text-white'>${s.dir > 0 ? 'Apply: add reps' : 'Apply: reduce reps'} to all blocks</button>` : '');
}

const BADGES = [
  ['target', 'First session', () => total() >= 1], ['dumbbell', '10 sessions', () => total() >= 10], ['medal', '50 sessions', () => total() >= 50], ['trophy', '100 sessions', () => total() >= 100],
  ['flame', '7-day streak', () => bestStreak() >= 7], ['bolt', '30-day streak', () => bestStreak() >= 30], ['crown', '100-day streak', () => bestStreak() >= 100], ['rocket', 'Elite level', () => S.level === 'elite'],
  ['activity', '20 push-ups', () => best('Push-Ups') >= 20], ['layers', '60s plank', () => best('Plank Hold') >= 60], ['legs', '50 squats', () => best('Squats') >= 50], ['scale', 'Body log', () => keys(S.body).length > 0]
];
function badges() {
  const n = BADGES.filter(b => b[2]()).length;
  return `<p class='mb-3 text-xs text-slate-400'>${n} of ${BADGES.length} earned</p><div class='grid grid-cols-4 gap-2'>${BADGES.map(b => `<div class='rounded-xl p-2 text-center ${b[2]() ? 'bg-amber-400/15' : 'bg-white/5 opacity-40'}'><p class='flex justify-center ${b[2]() ? 'text-amber-300' : ''}'>${I(b[0], 'h-7 w-7')}</p><p class='text-[10px] font-semibold leading-tight'>${b[1]}</p></div>`).join('')}</div>`;
}

const FIELDS = [['w', 'Weight', 'kg'], ['waist', 'Waist', 'cm'], ['chest', 'Chest', 'cm'], ['arm', 'Arm', 'cm'], ['thigh', 'Thigh', 'cm']];
const bodyPts = f => keys(S.body).filter(k => S.body[k][f] > 0).map(k => ({ k, v: S.body[k][f] }));
function bodyHtml() {
  const t = S.body[keyOf(today())] || {};
  const inputs = FIELDS.map(f => `<label class='block text-xs text-slate-400'>${f[1]} (${f[2]})<input data-f='body' data-m='${f[0]}' type='number' inputmode='decimal' step='0.1' min='0' value='${t[f[0]] || ''}' class='mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-center text-sm font-bold text-white' /></label>`).join('');
  const change = FIELDS.map(f => {
    const p = bodyPts(f[0]);
    if (p.length < 2) return '';
    const d = +(p[p.length - 1].v - p[0].v).toFixed(1);
    return `<div class='flex justify-between py-1 text-sm'><span>${f[1]}</span><span class='font-bold'>${d > 0 ? '+' : ''}${d} ${f[2]}</span></div>`;
  }).join('');
  const photos = S.photos.map((p, i) => `<div class='relative'><img src='${p.img}' alt='Progress ${p.d}' class='aspect-[3/4] w-full rounded-lg object-cover' /><span class='absolute bottom-1 left-1 rounded bg-black/60 px-1 text-[10px]'>${p.d.slice(5)}</span><button data-act='photo-del' data-i='${i}' class='absolute right-1 top-1 h-6 w-6 rounded-full bg-black/60 text-xs'>${I('x', 'mx-auto h-3 w-3')}</button></div>`).join('');
  return `<p class='mb-2 text-xs text-slate-400'>Log today</p><div class='grid grid-cols-3 gap-2'>${inputs}</div>
    ${change ? `<div class='mt-3 divide-y divide-white/10'><p class='pb-1 text-xs text-slate-400'>Change since first entry</p>${change}</div>` : ''}
    <p class='mb-1 mt-4 text-xs text-slate-400'>Weight trend</p>${chart(bodyPts('w'), '#a78bfa')}
    <p class='mb-2 mt-4 text-xs text-slate-400'>Progress photos (stored on this device only)</p>
    ${photos ? `<div class='mb-3 grid grid-cols-3 gap-2'>${photos}</div>` : ''}
    <button data-act='photo' class='w-full rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-semibold'>Add progress photo</button>`;
}

export function statsSections() {
  const charts = LADDER.map(L => `<div class='mb-4 last:mb-0'><div class='mb-1 flex justify-between text-sm'><span class='font-semibold'>${L.metric}</span><span class='text-xs text-slate-400'>${L.unit}</span></div>${chart(metricPts(L.metric), L.color)}</div>`).join('');
  return card('Streak and consistency', streakStats()) + card('Last 20 weeks', heat()) + card('Progress charts', charts) + card('Personal records', records()) +
    card('Summary', summary()) + card('Volume · last 30 days', volume()) + card('Level readiness', readyHtml()) + card('Progression', progHtml()) +
    card('Badges', badges()) + card('Body log', bodyHtml());
}