/* Coach: turns an exercise target into a per-second script (phase, count, rep) and a figure position */
import { best, isDeload } from './state.js';

const LEAD = 3;

/* auto-progression: exercise name -> logged metric; target becomes best..best+1 (capped so reps/holds fit 60s) */
const PROG = { 'Push-Ups': 'Push-Ups', 'Plank (knees OK)': 'Plank Hold', 'Bodyweight Squats': 'Squats' };
export function adapt(ex) {
  const m = PROG[ex.name], b = m ? best(m) : 0;
  if (!b || ex.fixed || isDeload() || (ex.reps != null && ex.reps >= b + 1)) return ex;
  if (m === 'Plank Hold') { const h = Math.min(b, 17); return Object.assign({}, ex, { target: h + '–' + (h + 1) + 's × 3' }); }
  const r = Math.min(b, 17);
  return Object.assign({}, ex, { target: r + '–' + (r + 1) + (m === 'Push-Ups' ? ' slow reps' : ' reps') });
}
const nums = t => (t.match(/\d+/g) || []).map(Number);
const ease = k => k * k * (3 - 2 * k);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* '2–3 slow reps' -> reps 3 | '5–6s × 3' -> hold 6s, 3 sets | '4–5 per leg' -> 2 sides | 'failure/max' -> max */
export function parse(ex) {
  const t = ex.target, n = nums(t);
  if (/failure|possible|max/i.test(t)) return { type: 'max' };
  if (!n.length) return { type: 'none' };
  if (/\d\s*s\s*[×x]\s*\d/i.test(t)) return { type: 'hold', hold: Math.max(...n.slice(0, -1)), sets: n[n.length - 1] };
  return { type: 'reps', reps: Math.max(...n), sides: /per (arm|leg)/i.test(t) ? 2 : 1 };
}

const DONE = (dur, el, idx) => ({ phase: 'DONE', kind: 'rest', count: Math.max(1, Math.ceil(dur - el)), sub: 'Rest until the next exercise', idx, t: 0 });

/* el = seconds since the stage started; t = figure position 0 (start pose) .. 1 (working pose) */
export function coachAt(s, el) {
  const p = s.plan, dur = s.dur;
  if (!p || p.type === 'none') return { phase: 'RECOVER', kind: 'rest', count: Math.max(1, Math.ceil(dur - el)), sub: s.desc, idx: -1, t: null };
  if (el < LEAD) return { phase: 'GET READY', kind: 'ready', count: Math.max(1, Math.ceil(LEAD - el)), sub: 'First rep starts soon', idx: -1, t: 0 };
  const x = el - LEAD;
  if (p.type === 'reps') {
    const total = p.reps * p.sides;
    const per = clamp(Math.floor((dur - LEAD - 2) / total), 3, 6);
    const r = Math.floor(x / per);
    if (r >= total) return DONE(dur, el, total);
    const f = (x - r * per) / per, down = f < 0.5;
    const side = p.sides === 2 ? (r < p.reps ? ' · first side' : ' · switch side') : '';
    return {
      phase: down ? 'DOWN' : 'UP', kind: down ? 'down' : 'up',
      count: Math.max(1, Math.ceil((down ? 0.5 - f : 1 - f) * per)),
      sub: 'Rep ' + ((r % p.reps) + 1) + ' of ' + p.reps + side,
      idx: r, t: ease(down ? f * 2 : 2 - f * 2)
    };
  }
  if (p.type === 'hold') {
    const len = Math.floor((dur - LEAD) / p.sets), k = Math.floor(x / len);
    if (k >= p.sets) return DONE(dur, el, p.sets);
    const w = x - k * len;
    if (w < p.hold) {
      return { phase: 'HOLD', kind: 'hold', count: Math.max(1, Math.ceil(p.hold - w)), sub: 'Set ' + (k + 1) + ' of ' + p.sets + ' · hold ' + p.hold + 's', idx: k, t: ease(clamp(w / 0.7, 0, 1)) };
    }
    return { phase: 'REST', kind: 'rest', count: Math.max(1, Math.ceil(len - w)), sub: k + 1 < p.sets ? 'Shake out, next set coming' : 'Last set done', idx: k, t: ease(clamp(1 - (w - p.hold) / 0.7, 0, 1)) };
  }
  const per = 6, r = Math.floor(x / per), f = (x % per) / per, down = f < 0.5;
  return {
    phase: down ? 'DOWN' : 'UP', kind: down ? 'down' : 'up',
    count: Math.max(1, Math.ceil((down ? 0.5 - f : 1 - f) * per)),
    sub: 'Rep ' + (r + 1) + ' · keep going until form breaks',
    idx: -1, t: ease(down ? f * 2 : 2 - f * 2)
  };
}
