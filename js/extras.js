/* Extras: water/protein tracker, notices, reminders, cloud sync, share card, photos, undo toast, drag reorder */
import { S, save, keyOf, today, pad, isDeload, weekN, streak, best, foodDay } from './state.js';
import { exportJson, importJson } from './backup.js';
import { I, figure, animateFigures, wave } from './icons.js';
import { sumVol } from './stats.js';
import { FOOD_DAYS } from './data.js';

const esc = s => String(s).replace(/[&<>']/g, c => '&#' + c.charCodeAt(0) + ';');
const tg = (a, ic, label, on) => `<button data-act='${a}' class='flex flex-1 items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm'><span class='flex items-center gap-2'>${I(ic, 'h-4 w-4')}${label}</span><span class='font-bold ${on ? 'text-emerald-400' : 'text-slate-500'}'>${on ? 'On' : 'Off'}</span></button>`;
const h3 = t => `<h3 class='mb-1 text-sm font-bold uppercase tracking-wider text-slate-400'>${t}</h3>`;

/* toast with optional Undo, lives outside #app so re-renders do not remove it */
let tt = 0;
export function toast(msg, action) {
  const old = document.getElementById('toast');
  if (old) old.remove();
  clearTimeout(tt);
  const a = typeof action === 'function' ? { label: 'Undo', fn: action } : action;
  const t = document.createElement('div');
  t.id = 'toast';
  t.className = 'fixed inset-x-4 bottom-24 z-20 mx-auto flex max-w-sm items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm shadow-lg';
  t.innerHTML = '<span>' + esc(msg) + '</span>' + (a ? `<button class='font-bold text-indigo-300'>${esc(a.label)}</button>` : '');
  if (a) t.querySelector('button').onclick = () => { a.fn(); t.remove(); };
  document.body.appendChild(t);
  tt = setTimeout(() => t.remove(), 6000);
}

/* backup reminder: after 3 finished sessions, ask for a backup every 7 days */
export function backupDue() {
  if (S.sync && S.sync.url) return false;
  if (Object.values(S.done).filter(Boolean).length < 3) return false;
  if (!S.lastBackup) return true;
  const [y, m, d] = S.lastBackup.split('-').map(Number);
  return (Date.now() - new Date(y, m - 1, d).getTime()) / 864e5 >= 7;
}

/* home: deload and backup notices, water and protein tracker */
export function homeHtml(fd) {
  const k = keyOf(today()), w = S.water[k] || 0, p = S.protein[k] || 0;
  const goal = Math.max(...(fd.protein.match(/\d+/g) || ['60']).map(Number));
  const pct = (v, g) => Math.min(100, Math.round((v / g) * 100));
  const btn = (act, d, label) => `<button data-act='${act}' data-d='${d}' class='h-9 min-w-9 rounded-full bg-white/10 px-3 text-sm font-bold'>${label}</button>`;
  let out = '';
  if (isDeload()) out += `<div class='mt-6 rounded-2xl border border-sky-400/30 bg-sky-400/10 p-4 text-sm'><b>Deload week.</b> Reps are about 40% lower so your body can recover. Full load returns next week.</div>`;
  if (backupDue()) out += `<div class='mt-6 flex items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm'><span>Your data lives only on this device. Save a backup.</span><button data-act='backup' class='shrink-0 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-amber-950'>Backup now</button></div>`;
  out += `<section class='mt-6 rounded-2xl border border-white/10 bg-white/5 p-4'>${h3('Water and protein')}
    <div class='mt-2 flex items-center justify-between'><span class='inline-flex items-center gap-1 text-sm'>${I('droplet', 'h-4 w-4 text-sky-300')} Water <b class='tabular-nums'>${w}</b> / 8 glasses</span><div class='flex gap-2'>${btn('wat', -1, '−')}${btn('wat', 1, '+')}</div></div>
    <div class='mt-2 h-2 rounded-full bg-white/10'><div class='h-2 rounded-full bg-sky-400' style='width:${pct(w, 8)}%'></div></div>
    <div class='mt-4 flex items-center justify-between'><span class='inline-flex items-center gap-1 text-sm'>${I('egg', 'h-4 w-4 text-amber-300')} Protein <b class='tabular-nums'>${p}</b> / ${goal} g</span><div class='flex gap-2'>${btn('pro', -10, '−10')}${btn('pro', 10, '+10')}${btn('pro', 25, '+25')}</div></div>
    <div class='mt-2 h-2 rounded-full bg-white/10'><div class='h-2 rounded-full bg-amber-400' style='width:${pct(p, goal)}%'></div></div></section>`;
  return out;
}

/* done screen: effort rating + share card */
export function rpeHtml() {
  const v = S.rpe[keyOf(today())] || 0;
  return `<section class='mt-4 rounded-2xl border border-white/10 bg-white/5 p-4'><p class='text-xs font-bold uppercase tracking-wider text-slate-400'>How hard was it? 1 easy · 10 max</p><div class='mt-3 grid grid-cols-5 gap-2'>${Array.from({ length: 10 }, (_, i) => `<button data-act='rpe' data-v='${i + 1}' class='rounded-lg border py-2 text-sm font-bold ${v === i + 1 ? 'border-transparent bg-indigo-500 text-white' : 'border-white/15 text-slate-300'}'>${i + 1}</button>`).join('')}</div><button data-act='share' class='mt-3 w-full rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-semibold'>Share my week card</button></section>`;
}

/* settings: deload, reminders, cloud sync */
export function settingsHtml() {
  const r = S.remind || {}, sup = typeof Notification !== 'undefined';
  return `<section class='mt-6 space-y-2'>${h3('Training')}<div class='flex gap-2'>${tg('dl', 'activity', 'Deload every 5th week', S.deload !== false)}</div></section>
  <section class='mt-6 space-y-2'>${h3('Reminder')}<div class='flex items-center gap-2'>${tg('rem', 'flame', 'Daily reminder', !!r.on)}<input data-f='remtime' type='time' value='${esc(r.time || '07:00')}' class='rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm font-bold text-white' /></div><p class='text-xs text-slate-500'>${sup ? 'Shows at that time while the app is open or installed.' : 'Notifications are not supported in this browser.'}</p></section>
  <section class='mt-6 space-y-2'>${h3('Water reminder')}<div class='flex gap-2'>${tg('wrem', 'droplet', 'Remind me to drink', !!(S.waterRem && S.waterRem.on))}</div><div class='flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3'><span class='text-sm'>Every</span><div class='flex items-center gap-3'><button data-act='wev-' class='h-8 w-8 rounded-full bg-white/10 font-bold'>−</button><span class='w-16 text-center text-sm font-bold tabular-nums'>${(S.waterRem && S.waterRem.every) || 60} min</span><button data-act='wev+' class='h-8 w-8 rounded-full bg-white/10 font-bold'>+</button></div></div><p class='text-xs text-slate-500'>Between 07:00 and 22:00 until you log 8 glasses. Also reminds you right after training. Works while the app is open or installed.</p></section>
  <section class='mt-6 space-y-2'>${h3('Cloud sync (optional)')}<input data-f='syncurl' type='url' placeholder='https://your-endpoint/bodytrain.json' value='${esc((S.sync && S.sync.url) || '')}' class='w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white' /><div class='flex gap-2'><button data-act='sync-up' class='flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold'>Upload</button><button data-act='sync-dn' class='flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold'>Download</button></div><p class='text-xs text-slate-500'>Use your own endpoint that accepts PUT and GET of JSON. Nothing leaves this device until you set one.</p></section>
  <section class='mt-6 space-y-2'>${h3('App')}<div class='flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3'><span class='inline-flex items-center gap-2 text-sm'>${I('refresh-cw', 'h-4 w-4 text-indigo-300')}Check for updates</span><button data-act='chkupd' class='rounded-lg bg-indigo-500 px-3 py-2 text-xs font-bold text-white'>Check</button></div><p class='text-xs text-slate-500'>Fetches the latest version and prompts a reload.</p></section>`;
}

export function toggleReminder() {
  if (S.remind.on) { S.remind.on = false; save(); return Promise.resolve(); }
  if (typeof Notification === 'undefined') { toast('Notifications are not supported here'); return Promise.resolve(); }
  return Notification.requestPermission().then(p => {
    S.remind.on = p === 'granted';
    S.remind.last = '';
    save();
    if (!S.remind.on) toast('Notification permission was not granted');
  });
}

function checkReminder() {
  const r = S.remind;
  if (!r || !r.on || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  const now = today(), k = keyOf(now);
  if (r.last === k || S.done[k] || pad(now.getHours()) + ':' + pad(now.getMinutes()) < (r.time || '07:00')) return;
  r.last = k;
  save();
  const o = { body: 'Time for your routine. Keep the streak going.', icon: 'icon.svg', tag: 'bt-remind' };
  const fallback = () => { try { new Notification('BodyTrain', o); } catch (e) { /* ignore */ } };
  if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(g => (g ? g.showNotification('BodyTrain', o) : fallback())).catch(fallback);
  else fallback();
}

/* generic notification: service worker first, plain Notification as fallback */
export function notify(title, body, tag, drink) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  const o = drink ? { body, icon: 'icon.svg', tag, data: { drink: true }, actions: [{ action: 'drink', title: 'I drank (+1 glass)' }] } : { body, icon: 'icon.svg', tag };
  const fallback = () => { try { const n = new Notification(title, o); if (drink) n.onclick = () => { window.focus(); logWater(1); }; } catch (e) { /* ignore */ } };
  if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(g => (g ? g.showNotification(title, o) : fallback())).catch(fallback);
  else fallback();
}

/* water reminders: repeat every S.waterRem.every minutes from 07:00 to 22:00 until 8 glasses are logged */
export function toggleWater() {
  const w = S.waterRem;
  if (w.on) { w.on = false; save(); return Promise.resolve(); }
  if (typeof Notification === 'undefined') { toast('Notifications are not supported here'); return Promise.resolve(); }
  return Notification.requestPermission().then(p => {
    w.on = p === 'granted';
    w.last = Date.now();
    save();
    if (w.on) notify('Water reminders on', 'Next reminder in ' + w.every + ' min.', 'bt-water');
    else toast('Notification permission was not granted');
  });
}

function checkWater() {
  const w = S.waterRem;
  if (!w || !w.on) return;
  const now = today(), h = now.getHours(), c = S.water[keyOf(now)] || 0;
  if (h < 7 || h >= 22 || c >= 8 || Date.now() - (w.last || 0) < w.every * 60000) return;
  w.last = Date.now();
  save();
  notify('Drink water', 'Glass ' + (c + 1) + ' of 8. Tap to log it.', 'bt-water', true);
}

/* called when the cool-down stage starts: rehydrate now, then the interval reminders continue */
export function waterAfterTraining() {
  const w = S.waterRem;
  if (!w || !w.on) return;
  w.last = Date.now();
  save();
  notify('Great work', 'Drink a glass of water now, then rest. Tap to log it.', 'bt-water', true);
}

/* auto counting: water (notification tap, wake stage) and protein (meal eaten, breakfast stage) */
let rr = () => { };
export function logWater(n) {
  const k = keyOf(today());
  S.water[k] = Math.max(0, (S.water[k] || 0) + n);
  if (n > 0 && S.waterRem) S.waterRem.last = Date.now();
  save();
  rr();
}

const MEAL_P = [[20, 28, 8], [55, 28, 8]]; /* approx grams per meal, per FOOD_DAYS index */
const foodIdx = () => foodDay();
const eatenToday = () => (S.eaten || {})[keyOf(today())] || {};
export const mealDone = t => eatenToday()[t] != null;

export function toggleMeal(i, on, fi) {
  const f = fi == null || isNaN(fi) || fi < 0 ? foodIdx() : fi, m = FOOD_DAYS[f].meals[i], k = keyOf(today());
  if (!m) return;
  const e = S.eaten || (S.eaten = {}), day = e[k] || (e[k] = {}), has = day[m.t] != null;
  if (on === undefined) on = !has;
  if (on === has) return;
  if (on) { day[m.t] = MEAL_P[f][i]; S.protein[k] = (S.protein[k] || 0) + day[m.t]; }
  else { S.protein[k] = Math.max(0, (S.protein[k] || 0) - day[m.t]); delete day[m.t]; }
  save();
}

export function mealsHtml(fd) {
  const fi = Math.max(0, FOOD_DAYS.indexOf(fd));
  return `<div class='mt-3 space-y-1.5 text-sm'>${fd.meals.map((x, i) => {
    const d = mealDone(x.t);
    return `<div class='flex items-center justify-between gap-2'><p><span class='inline-flex items-center gap-1 text-slate-400'>${I(x.i, 'h-4 w-4')}${x.t}</span> · ${x.d}</p><button data-act='meal' data-i='${i}' data-fi='${fi}' class='shrink-0 rounded-full px-3 py-1 text-xs font-bold ${d ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-300'}'>${d ? 'Ate ✓' : 'Ate +' + MEAL_P[fi][i] + 'g'}</button></div>`;
  }).join('')}</div>`;
}

/* notification tap: service worker messages the open app, or opens it with ?drink=1 */
export function initNotifyClicks(render) {
  rr = render;
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'DRINK') logWater(1); });
  if (new URLSearchParams(location.search).get('drink') === '1') {
    history.replaceState(null, '', location.pathname);
    logWater(1);
  }
}

/* cloud sync against the user's own JSON endpoint */
export const syncOn = () => !!(S.sync && S.sync.url);
export async function syncUp() {
  try { return (await fetch(S.sync.url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: exportJson() })).ok; } catch (e) { return false; }
}
export async function syncDown() {
  try {
    const r = await fetch(S.sync.url, { cache: 'no-store' });
    return r.ok ? importJson(await r.text()) : false;
  } catch (e) { return false; }
}
export const autoSync = () => { if (syncOn()) syncUp(); };

/* force-check for a new version; applies it and lets the app offer a reload */
export async function checkUpdate() {
  if (!('serviceWorker' in navigator)) { toast('Service workers are not supported in this browser'); return; }
  const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
  if (!reg) { toast('No service worker is registered'); return; }
  const before = reg.active;
  try { await reg.update(); } catch (e) { toast('Could not reach the update server'); return; }
  const sw = reg.waiting || reg.installing;
  if (!sw || sw === before) { toast('You are up to date'); return; }
  if (sw.state === 'installing') {
    await new Promise(res => {
      const h = () => { if (sw.state === 'installed') { sw.removeEventListener('statechange', h); res(); } };
      sw.addEventListener('statechange', h);
    });
  }
  sw.postMessage({ type: 'SKIP_WAITING' });
}

/* exercise demo modal: animated figure for a move, lives outside #app */
let demoRaF = 0;
export function showDemo(kind, name, target) {
  const old = document.getElementById('demo');
  if (old) old.remove();
  cancelAnimationFrame(demoRaF);
  const d = document.createElement('div');
  d.id = 'demo';
  d.className = 'fixed inset-0 z-30 flex items-center justify-center bg-slate-950/70 px-6 backdrop-blur-sm';
  d.innerHTML = `<div class='relative flex w-full max-w-sm flex-col items-center gap-2 rounded-3xl border border-white/10 bg-slate-900 px-6 pb-6 pt-8 text-center shadow-2xl'>
      <button data-demo-close class='absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-300'>${I('x', 'h-5 w-5')}</button>
      <p class='text-2xl font-extrabold text-white'>${esc(name || '')}</p>
      <p class='text-sm text-slate-400'>${esc(target || '')}</p>
      <div class='mt-2 text-indigo-300'>${figure(kind, 'h-64 w-64', true)}</div>
      <p class='mt-2 text-xs text-slate-500'>Tap outside or press Esc to close</p>
    </div>`;
  const close = () => {
    cancelAnimationFrame(demoRaF);
    d.remove();
    document.removeEventListener('keydown', esk);
  };
  const esk = e => { if (e.key === 'Escape') close(); };
  d.addEventListener('click', e => {
    if (e.target.closest('[data-demo-close]') || e.target === d) close();
  });
  document.addEventListener('keydown', esk);
  document.body.appendChild(d);
  const start = performance.now();
  const loop = now => {
    animateFigures(wave(now - start));
    demoRaF = requestAnimationFrame(loop);
  };
  demoRaF = requestAnimationFrame(loop);
}

export function pickPhoto(done) {
  const i = document.createElement('input');
  i.type = 'file';
  i.accept = 'image/*';
  i.onchange = () => {
    const f = i.files && i.files[0];
    if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      const s = Math.min(1, 480 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      S.photos.push({ d: keyOf(today()), img: c.toDataURL('image/jpeg', 0.6) });
      if (S.photos.length > 12) S.photos.shift();
      save();
      done(true);
    };
    img.onerror = () => done(false);
    img.src = url;
  };
  i.click();
}

export function shareCard() {
  const w = sumVol(7), c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1350;
  const g = c.getContext('2d'), bg = g.createLinearGradient(0, 0, 0, 1350);
  bg.addColorStop(0, '#1e1b4b');
  bg.addColorStop(1, '#0f172a');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = '#a5b4fc';
  g.font = 'bold 44px sans-serif';
  g.fillText('BODYTRAIN · WEEK ' + weekN(), 80, 140);
  g.fillStyle = '#ffffff';
  g.font = 'bold 150px sans-serif';
  g.fillText(String(streak()), 80, 330);
  g.font = '44px sans-serif';
  g.fillStyle = '#fbbf24';
  g.fillText('day streak', 80, 395);
  const rows = [['Sessions (7 days)', w.n], ['Minutes trained', w.min], ['Reps + hold seconds', w.units], ['Best push-ups', best('Push-Ups') || '–'], ['Best plank (s)', best('Plank Hold') || '–'], ['Best squats', best('Squats') || '–']];
  rows.forEach((r, i) => {
    const y = 520 + i * 125;
    g.fillStyle = 'rgba(255,255,255,0.07)';
    g.fillRect(80, y - 70, 920, 100);
    g.fillStyle = '#cbd5e1';
    g.font = '40px sans-serif';
    g.fillText(r[0], 110, y);
    g.fillStyle = '#ffffff';
    g.font = 'bold 56px sans-serif';
    g.textAlign = 'right';
    g.fillText(String(r[1]), 970, y);
    g.textAlign = 'left';
  });
  c.toBlob(b => {
    if (!b) return;
    const f = new File([b], 'bodytrain-week.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: 'My BodyTrain week' }).catch(() => { /* ignore */ }); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = f.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
}

/* touch and mouse drag-to-reorder through a handle with data-drag; rows carry data-row */
export function initDrag(move) {
  let from = -1;
  document.addEventListener('pointerdown', e => {
    const h = e.target.closest && e.target.closest('[data-drag]');
    if (!h) return;
    from = +h.dataset.drag;
    e.preventDefault();
  });
  document.addEventListener('pointerup', e => {
    if (from < 0) return;
    const f = from, el = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.dataset && x.dataset.row != null);
    from = -1;
    const to = el ? +el.dataset.row : -1;
    if (to >= 0 && to !== f) move(f, to);
  });
  document.addEventListener('pointercancel', () => { from = -1; });
}

/* field changes outside the exercise editor, plus the reminder loop */
export function initExtras(render) {
  document.addEventListener('change', e => {
    const el = e.target.closest && e.target.closest('[data-f]');
    if (!el) return;
    const f = el.dataset.f;
    if (f === 'body') {
      const k = keyOf(today()), o = S.body[k] || (S.body[k] = {}), v = parseFloat(el.value);
      if (v > 0) o[el.dataset.m] = v; else delete o[el.dataset.m];
      if (!Object.keys(o).length) delete S.body[k];
      save();
      render();
    } else if (f === 'remtime') {
      S.remind.time = el.value || '07:00';
      S.remind.last = '';
      save();
    } else if (f === 'syncurl') {
      S.sync.url = el.value.trim();
      save();
    }
  });
  setInterval(() => { checkReminder(); checkWater(); }, 30000);
  checkWater();
  checkReminder();
}