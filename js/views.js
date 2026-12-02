/* Markup for every screen + per-frame ring painter */
import { S, UI, keyOf, today, dayN, weekN, foodDay, dayKey, streak, fmt, best, weekCount } from './state.js';
import { BLOCKS, META, WEEK, FOOD_DAYS, LADDER, RULES, COLORS } from './data.js';
import { I, figure } from './icons.js';
import { R, cur, leftNow } from './engine.js';
import { beep } from './audio.js';
import { adapt } from './coach.js';

const CIRC = 603.2;
const rz = () => (UI.fresh ? 'rise' : '');
const breathText = ms => (ms % 10000 < 4000 ? 'Breathe in' : 'Breathe out');

function navBar() {
  const b = (a, ic, label) => `<button data-act='${a}' class='flex flex-1 flex-col items-center gap-1 py-3 text-xs font-semibold ${UI.view === a ? 'text-indigo-300 nav-on' : 'text-slate-400'}'>${I(ic, 'h-6 w-6')}${label}</button>`;
  return `<nav class='fixed inset-x-0 bottom-0 z-10 border-t border-white/10 bg-slate-950/90 backdrop-blur' style='padding-bottom:env(safe-area-inset-bottom)'><div class='mx-auto flex max-w-lg'>${b('home', 'home', 'Today')}${b('streak', 'flame', 'Streak')}${b('plan', 'list', 'Plan')}${b('settings', 'settings', 'Settings')}</div></nav>`;
}

function homeView() {
  const k = UI.sel || dayKey(), m = META[k], c = COLORS[k], fd = FOOD_DAYS[foodDay()];
  const doneToday = !!S.done[keyOf(today())];
  const total = 1 + S.medMin + (k === 'R' ? 0 : S.warmMin + 11) + 1;
  const chips = ['A', 'B', 'C', 'R'].map(x => `<button data-act='pick' data-v='${x}' class='rounded-full border px-1 py-1.5 text-center text-xs font-bold ${x === k ? COLORS[x].bg + ' border-transparent text-white' : 'border-white/15 text-slate-300'}'>${x === 'R' ? 'Rest' : 'Block ' + x}</button>`).join('');
  const glance = [
    ['droplet', 'Wake up', 'Water first', 'tap'],
    ['brain', 'Meditation', 'Breathing guide + auto timer', S.medMin + ' min']
  ].concat(k === 'R' ? [] : [
    ['activity', 'Warm-up', 'Arm circles + leg swings', S.warmMin + ' min'],
    ['flame', 'Training', '10 exercises · 1 per minute · auto beeps', '10 min']
  ]).concat([['utensils', 'Breakfast', 'Within 30–60 min', 'tap']]);
  return `
  <header class='${rz()}' style='--i:0'>
    <p class='text-xs font-semibold uppercase tracking-widest text-indigo-300'>Day ${dayN()} · Week ${weekN()} · 🔥 ${streak()} streak</p>
    <h1 class='mt-1 text-3xl font-extrabold tracking-tight'>${today().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</h1>
  </header>
  <section class='card-hero mt-5 rounded-3xl border ${c.card} p-5 ${rz()}' style='--i:1'>
    <div class='flex items-center justify-between'>
      <div><p class='text-xs font-bold uppercase tracking-wider ${c.t}'>${k === 'R' ? 'Today' : 'Block ' + k}</p><h2 class='mt-1 text-2xl font-extrabold'>${m.name}</h2></div>
      <span class='text-4xl'>${m.emoji}</span>
    </div>
    <div class='mt-3 grid grid-cols-4 gap-2'>${chips}</div>
    <button data-act='start' class='mt-5 flex w-full items-center justify-center gap-2 rounded-2xl ${c.bg} py-4 text-lg font-extrabold text-white shadow-lg'>${I('play', 'h-6 w-6')} ${doneToday ? 'Start again' : 'Start routine'} · ~${total} min</button>
    ${doneToday ? `<p class='mt-3 text-center text-sm font-semibold text-emerald-400'>✓ Today is already done — nice work</p>` : ''}
  </section>
  <section class='mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 ${rz()}' style='--i:2'>
    <div class='flex items-center justify-between'><h3 class='text-sm font-bold uppercase tracking-wider text-slate-400'>This week</h3><span class='text-sm font-bold text-emerald-400'>${weekCount()} / 6 sessions</span></div>
    <div class='mt-3 grid grid-cols-3 gap-2 text-center'>${LADDER.map(L => { const b = best(L.metric); return `<div class='rounded-xl bg-white/5 px-2 py-2'><p class='text-xs text-slate-400'>${L.metric}</p><p class='text-xl font-extrabold tabular-nums'>${b || '–'}</p><p class='text-xs font-semibold text-indigo-300'>${b ? 'try ' + (b + 1) : 'log it after a run'}</p></div>`; }).join('')}</div>
  </section>
  <section class='mt-6 ${rz()}' style='--i:2'>
    <h3 class='mb-3 text-sm font-bold uppercase tracking-wider text-slate-400'>What happens</h3>
    <div class='space-y-2'>${glance.map((g, i) => `<div class='flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3'><span class='flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300'>${I(g[0], 'h-5 w-5')}</span><div class='min-w-0 flex-1'><p class='text-sm font-semibold'>${i + 1}. ${g[1]}</p><p class='text-xs text-slate-400'>${g[2]}</p></div><span class='text-xs font-bold text-slate-400'>${g[3]}</span></div>`).join('')}</div>
  </section>
  ${k === 'R' ? '' : `<section class='mt-6 ${rz()}' style='--i:3'>
    <h3 class='mb-3 text-sm font-bold uppercase tracking-wider text-slate-400'>${m.name} · 10 minutes</h3>
    <div class='space-y-2'>${m.exercises.map(adapt).map(ex => `<div class='flex items-center gap-3 rounded-xl border border-white/5 bg-white/5 px-3 py-2.5'><span class='flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${ex.min === 10 ? 'bg-amber-400 text-amber-950' : 'bg-white/10'}'>${ex.min}</span><div class='min-w-0 flex-1'><div class='text-sm font-semibold'>${ex.name}</div><div class='text-xs text-slate-400'>${ex.target} · ${ex.note}</div></div><span class='${c.t}'>${figure(ex.icon, 'h-11 w-11')}</span></div>`).join('')}</div>
  </section>`}
  <section class='mt-6 rounded-2xl border ${fd.color} p-4 ${rz()}' style='--i:4'>
    <div class='flex items-center justify-between'><h3 class='font-bold'>🍽️ ${fd.title}</h3><span class='rounded-full bg-white/10 px-3 py-1 text-xs font-semibold'>${fd.protein}</span></div>
    <div class='mt-3 space-y-1.5 text-sm'>${fd.meals.map(x => `<p><span class='text-slate-400'>${x.t}</span> · ${x.d}</p>`).join('')}</div>
    <button data-act='food' class='mt-3 text-xs font-semibold text-indigo-300 underline'>Wrong food day? Switch</button>
  </section>
  ${navBar()}`;
}

const stepper = (label, key, val) => `<div class='flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3'><span class='text-sm'>${label}</span><div class='flex items-center gap-3'><button data-act='${key}-' class='h-8 w-8 rounded-full bg-white/10 font-bold'>−</button><span class='w-14 text-center text-sm font-bold tabular-nums'>${val} min</span><button data-act='${key}+' class='h-8 w-8 rounded-full bg-white/10 font-bold'>+</button></div></div>`;
const toggle = (a, ic, label, on) => `<button data-act='${a}' class='flex flex-1 items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm'><span class='flex items-center gap-2'>${I(ic, 'h-4 w-4')}${label}</span><span class='font-bold ${on ? 'text-emerald-400' : 'text-slate-500'}'>${on ? 'On' : 'Off'}</span></button>`;

function settingsView() {
  return `
  <header class='${rz()}'><p class='text-xs font-semibold uppercase tracking-widest text-indigo-300'>Preferences</p><h1 class='mt-1 text-3xl font-extrabold tracking-tight'>Settings</h1></header>
  <section class='mt-6 space-y-2 ${rz()}' style='--i:1'>
    <h3 class='mb-1 text-sm font-bold uppercase tracking-wider text-slate-400'>Sound</h3>
    <div class='flex gap-2'>${toggle('snd', S.sound ? 'sound' : 'mute', 'Beeps', S.sound)}${toggle('voice', 'talk', 'Voice', S.voice)}</div>
  </section>
  <section class='mt-6 space-y-2 ${rz()}' style='--i:2'>
    <h3 class='mb-1 text-sm font-bold uppercase tracking-wider text-slate-400'>Timers</h3>
    ${stepper('Meditation', 'med', S.medMin)}
    ${stepper('Warm-up', 'warm', S.warmMin)}
  </section>
  <section class='mt-6 space-y-2 ${rz()}' style='--i:3'>
    <h3 class='mb-1 text-sm font-bold uppercase tracking-wider text-slate-400'>Plan</h3>
    <p class='text-xs text-slate-400'>Started ${S.start} · Day ${dayN()}</p>
    <div class='flex gap-2'><button data-act='backup' class='flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold'>${I('list', 'h-4 w-4')} Backup</button><button data-act='restore' class='flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold'>${I('restart', 'h-4 w-4')} Restore</button></div>
    <button data-act='reset' class='mt-2 flex items-center gap-2 text-xs font-semibold text-slate-500'>${I('restart', 'h-4 w-4')} Restart plan from today</button>
  </section>
  ${navBar()}`;
}

function bestStreak() {
  const ks = Object.keys(S.done).filter(k => S.done[k]).sort();
  if (!ks.length) return 0;
  const [y, m, dd] = ks[0].split('-').map(Number);
  const d = new Date(y, m - 1, dd), end = today();
  let run = 0, top = 0;
  while (d <= end) {
    if (S.done[keyOf(d)]) { run++; top = Math.max(top, run); }
    else if (d.getDay() !== 0) run = 0;
    d.setDate(d.getDate() + 1);
  }
  return top;
}

function streakView() {
  const total = Object.values(S.done).filter(Boolean).length;
  const now = today(), [sy, sm] = S.start.split('-').map(Number);
  const minM = (sy - now.getFullYear()) * 12 + (sm - 1 - now.getMonth());
  UI.month = Math.max(minM, Math.min(0, UI.month));
  const first = new Date(now.getFullYear(), now.getMonth() + UI.month, 1);
  const lead = (first.getDay() + 6) % 7, dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const tk = keyOf(now), title = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const cal = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span class='text-center text-xs font-bold text-slate-500'>${x}</span>`).join('') + '<span></span>'.repeat(lead) + Array.from({ length: dim }, (_, i) => {
    const key = keyOf(new Date(first.getFullYear(), first.getMonth(), i + 1));
    const ok = S.done[key];
    return `<span class='pop flex h-10 items-center justify-center rounded-lg text-xs font-bold ${ok ? 'bg-emerald-500 text-white' : key === tk ? 'border border-indigo-400 text-indigo-300' : key < S.start ? 'bg-white/5 text-slate-600' : 'bg-white/5 text-slate-500'}' style='--i:${i}'>${i + 1}</span>`;
  }).join('');
  const stat = (v, label) => `<div class='rounded-xl bg-white/5 px-2 py-3 text-center'><p class='text-2xl font-extrabold tabular-nums'>${v}</p><p class='text-xs text-slate-400'>${label}</p></div>`;
  return `
  <header class='${rz()}'><p class='text-xs font-semibold uppercase tracking-widest text-indigo-300'>Consistency</p><h1 class='mt-1 text-3xl font-extrabold tracking-tight'>Streak</h1></header>
  <section class='mt-6 rounded-3xl border border-amber-400/30 bg-amber-400/10 p-6 text-center ${rz()}' style='--i:1'>
    <div class='text-6xl'>🔥</div>
    <p class='mt-2 text-5xl font-extrabold tabular-nums'>${streak()}</p>
    <p class='mt-1 text-sm font-semibold text-amber-300'>day streak</p>
  </section>
  <section class='mt-4 grid grid-cols-3 gap-2 ${rz()}' style='--i:2'>${stat(bestStreak(), 'Best streak')}${stat(total, 'Total done')}${stat(weekCount() + '/6', 'This week')}</section>
  <section class='mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 ${rz()}' style='--i:3'>
    <div class='mb-3 flex items-center justify-between'><button data-act='cal-' class='flex h-9 w-9 items-center justify-center rounded-full bg-white/10 ${UI.month <= minM ? 'opacity-30' : ''}'>${I('prev', 'h-5 w-5')}</button><p class='text-sm font-bold uppercase tracking-wider text-slate-300'>${title}</p><button data-act='cal+' class='flex h-9 w-9 items-center justify-center rounded-full bg-white/10 ${UI.month >= 0 ? 'opacity-30' : ''}'>${I('next', 'h-5 w-5')}</button></div>
    <div class='grid grid-cols-7 gap-1.5'>${cal}</div>
  </section>
  <p class='mt-4 text-center text-xs text-slate-500'>Sundays are rest days and never break the streak</p>
  ${navBar()}`;
}

/* live coach panel: phase word, per-second count, rep/set dots (filled each frame by paintCoach) */
function coachBlock(s) {
  const p = s.plan, n = p.type === 'reps' ? p.reps * p.sides : p.type === 'hold' ? p.sets : 0;
  const dots = Array.from({ length: n }, (_, i) => `<span data-d='${i}' class='h-2.5 w-2.5 rounded-full' style='background:rgba(255,255,255,.15)'></span>`).join('');
  return `<div class='coach mt-3 text-center'><div id='phase' class='text-3xl font-extrabold tracking-widest'>&nbsp;</div><div id='cnt' class='text-6xl font-extrabold tabular-nums'>&nbsp;</div><p id='sub' class='mt-1 text-sm text-slate-400'>&nbsp;</p><div class='mt-2 flex flex-wrap justify-center gap-1.5'>${dots}</div></div>`;
}

function runView() {
  const s = cur(), n = R.stages.length, c = COLORS[R.key];
  const pct = Math.round((R.i / n) * 100), from = UI.prevPct;
  UI.prevPct = pct;
  const next = s.k === 'ex' ? R.stages[R.i + 1] : null;
  let body = '';
  if (s.dur) {
    const left = leftNow(), elapsed = Math.round(s.dur * 1000 - left), isMed = s.k === 'med';
    let inner;
    if (isMed) inner = `<div class='orb ${R.paused ? 'is-paused' : ''}' style='animation-delay:-${elapsed}ms;--c:${c.hex}'></div>`;
    else if (s.pose) inner = figure(s.pose, 'h-3/5 w-3/5', true);
    else inner = `<span class='float'>${I(s.icon, 'h-24 w-24', 1.4)}</span>`;
    const off = (CIRC * (1 - left / (s.dur * 1000))).toFixed(1);
    body = `
    <div id='ringwrap' class='relative mx-auto mt-3' style='width:min(58vw,25dvh);height:min(58vw,25dvh)'>
      <svg viewBox='0 0 220 220' class='absolute inset-0 -rotate-90'>
        <circle cx='110' cy='110' r='96' fill='none' stroke='rgba(255,255,255,.08)' stroke-width='10'/>
        <circle id='ringp' cx='110' cy='110' r='96' fill='none' stroke='${c.hex}' stroke-width='10' stroke-linecap='round' stroke-dasharray='${CIRC}' style='stroke-dashoffset:${off};filter:drop-shadow(0 0 6px ${c.hex})'/>
      </svg>
      <div class='absolute inset-0 flex items-center justify-center ${c.t}'>${inner}</div>
    </div>
    <div id='tm' class='mt-2 text-center font-extrabold tabular-nums ${s.k === 'ex' ? 'text-xl text-slate-500' : 'text-6xl'}'>${fmt(Math.ceil(left / 1000))}</div>
    ${R.paused ? `<p class='mt-1 text-center text-sm font-bold text-amber-400'>PAUSED</p>` : ''}
    <h2 class='mt-3 text-center text-2xl font-extrabold'>${s.title}</h2>
    ${s.fin ? `<p class='mt-1 text-center text-xs font-bold uppercase tracking-widest text-amber-400'>Finisher — go to failure</p>` : ''}
    ${s.target ? `<p class='mx-auto mt-3 w-fit rounded-full ${c.bg} px-4 py-1.5 text-sm font-bold text-white'>Target: ${s.target}</p>` : ''}
    ${s.k === 'ex' ? coachBlock(s) : ''}
    <p id='cue' class='mt-3 text-center ${isMed ? 'text-xl font-bold ' + c.t : 'text-slate-300'}'>${isMed ? breathText(elapsed) : s.desc}</p>
    ${isMed ? `<p class='mx-auto mt-2 max-w-xs text-center text-xs text-slate-500'>${s.desc}</p>` : ''}
    ${s.k === 'ex' ? `<div class='mt-4 flex justify-center gap-1.5'>${Array.from({ length: 10 }, (_, i) => `<span class='h-2 w-2 rounded-full' style='background:${i + 1 < s.min ? c.hex : i + 1 === s.min ? '#fff' : 'rgba(255,255,255,.15)'}'></span>`).join('')}</div>` : ''}
    ${next ? `<p class='mt-4 text-center text-xs text-slate-500'>Next: <span class='font-semibold text-slate-300'>${next.title}</span></p>` : ''}`;
  } else {
    const fd = FOOD_DAYS[foodDay()];
    const meals = s.k === 'eat' ? `<div class='mx-auto mt-5 max-w-sm space-y-1.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-left text-sm'><p class='font-bold'>${fd.title}</p>${fd.meals.map(x => `<p><span class='text-slate-400'>${x.t}</span> · ${x.d}</p>`).join('')}</div>` : '';
    body = `
    <div class='mt-10 text-center'>
      <span class='float mx-auto flex h-32 w-32 items-center justify-center rounded-full ${c.card} border ${c.t}'>${I(s.icon, 'h-16 w-16', 1.6)}</span>
      <h2 class='mt-6 text-3xl font-extrabold'>${s.title}</h2>
      <p class='mx-auto mt-3 max-w-sm text-slate-300'>${s.desc}</p>
      ${meals}
      <p class='mt-6 text-xs text-slate-500'>Waiting for you — tap when done</p>
    </div>`;
  }
  const ctl = s.dur
    ? `<div class='mt-6 flex items-center justify-center gap-5'>
        <button data-act='prev' class='flex h-14 w-14 items-center justify-center rounded-full bg-white/10 ${R.i === 0 ? 'opacity-30' : ''}'>${I('prev', 'h-6 w-6')}</button>
        <button data-act='pause' class='flex h-20 w-20 items-center justify-center rounded-full ${c.bg} text-white shadow-lg'>${I(R.paused ? 'play' : 'pause', 'h-9 w-9')}</button>
        <button data-act='next' class='flex h-14 w-14 items-center justify-center rounded-full bg-white/10'>${I('next', 'h-6 w-6')}</button>
      </div>`
    : `<div class='mt-8 flex gap-3'>
        <button data-act='prev' class='flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 ${R.i === 0 ? 'opacity-30' : ''}'>${I('prev', 'h-6 w-6')}</button>
        <button data-act='next' class='flex flex-1 items-center justify-center gap-2 rounded-2xl ${c.bg} py-4 text-lg font-extrabold text-white shadow-lg'>${I('check', 'h-6 w-6')} ${s.cta}</button>
      </div>`;
  return `
  <div class='flex items-center justify-between'>
    <button data-act='quit' class='flex h-9 w-9 items-center justify-center rounded-full bg-white/10'>${I('x', 'h-5 w-5')}</button>
    <p class='text-xs font-bold uppercase tracking-widest text-slate-400'>Step ${R.i + 1} / ${n}</p>
    <button data-act='snd' class='flex h-9 w-9 items-center justify-center rounded-full bg-white/10'>${I(S.sound ? 'sound' : 'mute', 'h-5 w-5')}</button>
  </div>
  <div class='mt-3 h-1.5 rounded-full bg-white/10'><div class='bar' style='--from:${from}%;width:${pct}%;background:${c.hex};color:${c.hex}'></div></div>
  <div class='${UI.fresh ? 'stage-in' : ''}'>${body}</div>
  <div class='dock fixed inset-x-0 bottom-0 z-10 border-t border-white/10 bg-slate-950/95 px-4 pt-3 backdrop-blur'><div class='mx-auto max-w-lg'>${ctl}</div></div>`;
}

const CONFETTI = ['#fb7185', '#38bdf8', '#34d399', '#fbbf24', '#a78bfa'];
const confetti = () => Array.from({ length: 40 }, (_, i) =>
  `<i class='cf' style='left:${(Math.random() * 100).toFixed(1)}%;background:${CONFETTI[i % CONFETTI.length]};animation-delay:${(Math.random() * 0.9).toFixed(2)}s;animation-duration:${(2.4 + Math.random() * 1.8).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg'></i>`).join('');

function doneView() {
  const tk = dayKey(1), tf = FOOD_DAYS[foodDay(1)];
  const td = S.log[keyOf(today())] || {};
  const logRows = LADDER.map((L, i) => `<div class='flex items-center justify-between py-1.5'><span class='text-sm'>${L.metric} <span class='text-xs text-slate-400'>${L.unit}</span></span><div class='flex items-center gap-3'><button data-act='log' data-i='${i}' data-d='-1' class='h-8 w-8 rounded-full bg-white/10 font-bold'>−</button><span id='lg-${i}' class='w-10 text-center font-bold tabular-nums'>${td[L.metric] ?? (best(L.metric) || L.start)}</span><button data-act='log' data-i='${i}' data-d='1' class='h-8 w-8 rounded-full bg-white/10 font-bold'>+</button></div></div>`).join('');
  const dots = Array.from({ length: 28 }, (_, i) => {
    const d = today();
    d.setDate(d.getDate() - (27 - i));
    const ok = S.done[keyOf(d)];
    return `<span class='pop flex h-8 w-8 items-center justify-center rounded-lg text-[10px] font-bold ${ok ? 'bg-emerald-500 text-white' : i === 27 ? 'border border-indigo-400 text-indigo-300' : 'bg-white/5 text-slate-500'}' style='--i:${i}'>${d.getDate()}</span>`;
  }).join('');
  return `
  ${UI.fresh ? `<div class='confetti'>${confetti()}</div>` : ''}
  <div class='mt-10 text-center'>
    <div class='trophy text-7xl'>🏆</div>
    <h1 class='mt-4 text-3xl font-extrabold ${rz()}' style='--i:3'>Routine complete!</h1>
    <p class='mt-2 text-slate-400 ${rz()}' style='--i:4'>Day ${dayN()} · 🔥 ${streak()} day streak</p>
  </div>
  <section class='mt-8 rounded-2xl border border-white/10 bg-white/5 p-4 ${rz()}' style='--i:5'>
    <p class='mb-3 text-xs font-bold uppercase tracking-wider text-slate-400'>Last 28 days</p>
    <div class='flex flex-wrap gap-1.5'>${dots}</div>
  </section>
  <section class='mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm ${rz()}' style='--i:6'>
    <p class='text-xs font-bold uppercase tracking-wider text-slate-400'>Tomorrow</p>
    <p class='mt-1 font-semibold'>${META[tk].emoji} ${META[tk].name}${tk === 'R' ? '' : ' · Block ' + tk}</p>
    <p class='text-slate-400'>${tf.title}</p>
  </section>
  <section class='mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 ${rz()}' style='--i:7'>
    <p class='text-xs font-bold uppercase tracking-wider text-slate-400'>Log your best today</p>
    <div class='mt-1 divide-y divide-white/10'>${logRows}</div>
  </section>
  <p class='mt-4 text-center text-xs text-slate-500'>Sleep 7+ hours · milk tonight · add 1–2 reps this week</p>
  <button data-act='again' class='mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-500 py-4 text-lg font-extrabold text-white shadow-lg'>${I('restart', 'h-6 w-6')} New start</button>`;
}

function planView() {
  const dow = (today().getDay() + 6) % 7;
  const week = WEEK.map((w, i) => `<div class='rounded-xl border p-3 text-center ${COLORS[w.k].card} ${i === dow ? 'ring-2 ring-white/60' : ''}'><p class='text-xs font-bold uppercase'>${w.d}</p><p class='mt-1 text-2xl font-extrabold ${COLORS[w.k].t}'>${w.k === 'R' ? '✕' : w.k}</p></div>`).join('');
  const blocks = BLOCKS.map(b => `
    <div class='rounded-2xl border ${COLORS[b.key].card} p-4'>
      <div class='flex items-center justify-between'><div><span class='text-xs font-bold uppercase tracking-wider ${COLORS[b.key].t}'>Block ${b.key}</span><h3 class='text-lg font-bold'>${b.name}</h3></div><span class='text-2xl'>${b.emoji}</span></div>
      <div class='mt-3 space-y-1.5'>${b.exercises.map(ex => `<div class='flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2'><span class='w-5 text-xs font-bold text-slate-400'>${ex.min}</span><div class='min-w-0 flex-1'><p class='text-sm font-semibold'>${ex.name}</p><p class='text-xs text-slate-400'>${ex.target}</p></div><span class='${COLORS[b.key].t}'>${figure(ex.icon, 'h-10 w-10')}</span></div>`).join('')}</div>
    </div>`).join('');
  const food = FOOD_DAYS.map(f => `<div class='rounded-2xl border ${f.color} p-4'><div class='flex items-center justify-between'><h3 class='font-bold'>${f.title}</h3><span class='rounded-full bg-white/10 px-3 py-1 text-xs font-semibold'>${f.protein}</span></div><div class='mt-2 space-y-1 text-sm'>${f.meals.map(x => `<p><span class='text-slate-400'>${x.t}</span> · ${x.d}</p>`).join('')}</div></div>`).join('');
  const ladder = LADDER.map(L => `
    <div class='rounded-2xl border border-white/10 bg-white/5 p-4'>
      <div class='mb-2 flex items-center justify-between'><p class='font-bold'>${L.metric}</p><p class='text-xs text-slate-400'>${L.start} → ${L.end} ${L.unit} · best ${best(L.metric) || '–'}</p></div>
      <div class='flex items-end gap-3'>${[1, 2, 3, 4].map(w => {
    const val = Math.round(L.start + (L.end - L.start) * (w / 4));
    const h = Math.max(12, Math.round((val / L.end) * 100));
    return `<div class='flex flex-1 flex-col items-center gap-1'><span class='text-xs font-bold'>${val}</span><div class='flex h-16 w-full items-end overflow-hidden rounded-t-lg bg-white/5'><div class='w-full rounded-t-lg' style='height:${h}%;background:${L.color};opacity:${w === Math.min(4, weekN()) ? 1 : 0.4}'></div></div><span class='text-xs ${w === Math.min(4, weekN()) ? 'font-bold text-white' : 'text-slate-500'}'>W${w}</span></div>`;
  }).join('')}</div>
    </div>`).join('');
  const rules = RULES.map(r => `<li class='flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm'><span class='mt-0.5 text-emerald-400'>${I('check', 'h-5 w-5', 2.4)}</span><span>${r}</span></li>`).join('');
  return `
  <header class='${rz()}'><p class='text-xs font-semibold uppercase tracking-widest text-indigo-300'>Reference</p><h1 class='mt-1 text-3xl font-extrabold tracking-tight'>Your Plan</h1></header>
  <div class='${rz()}' style='--i:1'><h2 class='mb-3 mt-6 text-lg font-bold'>📅 The Week</h2><div class='grid grid-cols-7 gap-1.5'>${week}</div></div>
  <div class='${rz()}' style='--i:2'><h2 class='mb-3 mt-8 text-lg font-bold'>🏋️ Your 3 Ten-Minute Blocks</h2><div class='space-y-4'>${blocks}</div></div>
  <div class='${rz()}' style='--i:3'><h2 class='mb-3 mt-8 text-lg font-bold'>🍽️ 2-Day Food Cycle</h2><div class='space-y-3'>${food}</div></div>
  <div class='${rz()}' style='--i:4'><h2 class='mb-3 mt-8 text-lg font-bold'>📈 Progression Ladder</h2><div class='space-y-3'>${ladder}</div></div>
  <div class='${rz()}' style='--i:5'><h2 class='mb-3 mt-8 text-lg font-bold'>⭐ Non-Negotiable Rules</h2><ul class='space-y-2'>${rules}</ul></div>
  ${navBar()}`;
}

export function render() {
  const v = { home: homeView, plan: planView, settings: settingsView, streak: streakView, run: runView, done: doneView }[UI.view];
  document.getElementById('app').innerHTML = v();
  UI.fresh = false;
}

const KC = { ready: 'text-amber-300', down: 'text-sky-300', up: 'text-emerald-300', hold: 'text-fuchsia-300', rest: 'text-slate-400' };
const TONE = { down: 440, up: 660, hold: 880, rest: 330 };
let lastKey = '';

/* per-frame: updates the phase word, the 3-2-1 count, the rep dots and beeps on every phase change */
export function paintCoach(c) {
  const ph = document.getElementById('phase');
  if (!ph || !c) return;
  const cn = document.getElementById('cnt'), sb = document.getElementById('sub');
  if (ph.dataset.k !== c.kind) {
    ph.dataset.k = c.kind;
    ph.className = 'text-3xl font-extrabold tracking-widest ' + KC[c.kind];
    cn.className = 'text-6xl font-extrabold tabular-nums ' + KC[c.kind];
  }
  if (ph.textContent !== c.phase) ph.textContent = c.phase;
  const ct = String(c.count);
  if (cn.textContent !== ct) {
    cn.textContent = ct;
    try { cn.animate([{ transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 240, easing: 'ease-out' }); } catch (e) { /* ignore */ }
  }
  if (sb.textContent !== c.sub) sb.textContent = c.sub;
  const hex = COLORS[R.key].hex;
  document.querySelectorAll('[data-d]').forEach(d => {
    const i = +d.dataset.d;
    d.style.background = i < c.idx ? hex : i === c.idx ? '#fff' : 'rgba(255,255,255,.15)';
  });
  const key = R.i + c.phase + c.idx;
  if (key !== lastKey) {
    lastKey = key;
    if (!R.paused && c.kind !== 'ready' && TONE[c.kind]) beep(TONE[c.kind], 0.09);
  }
}

/* called every animation frame while a routine runs: smooth ring + clock + breathing label */
export function paintRun() {
  const s = cur();
  if (!s || !s.dur) return;
  const left = leftNow(), sec = Math.ceil(left / 1000);
  const rp = document.getElementById('ringp');
  if (rp) rp.style.strokeDashoffset = (CIRC * (1 - left / (s.dur * 1000))).toFixed(1);
  const tm = document.getElementById('tm');
  const txt = fmt(sec);
  if (tm && tm.textContent !== txt) tm.textContent = txt;
  const w = document.getElementById('ringwrap');
  if (w) w.classList.toggle('urgent', !R.paused && sec > 0 && sec <= 3 && (s.k === 'ex' || s.k === 'ready'));
  if (s.k === 'med') {
    const cue = document.getElementById('cue');
    const t = breathText(Math.round(s.dur * 1000 - left));
    if (cue && cue.textContent !== t) cue.textContent = t;
  }
}
