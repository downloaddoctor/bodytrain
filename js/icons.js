/* UI line icons + tweened stick-figure exercise animations */
export const PATHS = {
  sunrise: `<path d='M12 3v4M5.6 8.6l2.2 2.2M18.4 8.6l-2.2 2.2M3 18h18M7 18a5 5 0 0 1 10 0'/>`,
  sunset: `<path d='M12 3v5M9.5 5.5L12 8l2.5-2.5M3 18h18M7 18a5 5 0 0 1 10 0'/>`,
  legs: `<path d='M9 3h6M9 3l-1 8 2 10M15 3l1 8-2 10'/>`,
  arrowup: `<path d='M12 20V5M6 11l6-6 6 6'/>`,
  arrowdown: `<path d='M12 4v15M6 13l6 6 6-6'/>`,
  droplet: `<path d='M12 3s6 6.2 6 10.5A6 6 0 0 1 6 13.5C6 9.2 12 3 12 3z'/>`,
  brain: `<circle cx='12' cy='5.5' r='2.5'/><path d='M4 20c0-4 3.5-6.5 8-6.5s8 2.5 8 6.5M8 13l4 1.5 4-1.5'/>`,
  activity: `<path d='M3 12h4l3-8 4 16 3-8h4'/>`,
  flame: `<path d='M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z'/>`,
  utensils: `<path d='M6 3v8M9 3v8M6 7h3M7.5 11v10M17 3c-2 2-3 5-3 8h3v10M17 3v8'/>`,
  moon: `<path d='M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z'/>`,
  check: `<path d='M4 12l5 5L20 6'/>`,
  play: `<path d='M7 4l13 8-13 8z'/>`,
  pause: `<path d='M8 5v14M16 5v14'/>`,
  next: `<path d='M5 5l10 7-10 7zM19 5v14'/>`,
  prev: `<path d='M19 5L9 12l10 7zM5 5v14'/>`,
  sound: `<path d='M4 9v6h4l5 4V5L8 9zM16 9c1.5 1.5 1.5 4.5 0 6'/>`,
  mute: `<path d='M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6'/>`,
  talk: `<path d='M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3'/>`,
  home: `<path d='M3 11l9-8 9 8v10H3z'/>`,
  list: `<path d='M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'/>`,
  restart: `<path d='M3 12a9 9 0 1 0 3-6.7M3 4v5h5'/>`,
  x: `<path d='M6 6l12 12M18 6L6 18'/>`,
  trophy: `<path d='M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M9 20h6M10 17h4v3h-4z'/>`,
  target: `<circle cx='12' cy='12' r='9'/><circle cx='12' cy='12' r='5'/><circle cx='12' cy='12' r='1'/>`,
  medal: `<circle cx='12' cy='15' r='5'/><path d='M8.5 3l3.5 7 3.5-7M12 12.5v5'/>`,
  crown: `<path d='M3 8l4 4 5-7 5 7 4-4-2 11H5z'/>`,
  rocket: `<path d='M12 3c4 2 6 6 5 11l-2 2H9l-2-2c-1-5 1-9 5-11zM9 16l-2 4 4-1M15 16l2 4-4-1'/><circle cx='12' cy='10' r='1.5'/>`,
  bolt: `<path d='M13 3L5 14h6l-1 7 8-11h-6z'/>`,
  scale: `<path d='M12 4v16M6 20h12M5 8h14M5 8l-3 6a3 3 0 0 0 6 0zM19 8l-3 6a3 3 0 0 0 6 0z'/>`,
  dumbbell: `<path d='M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12'/>`,
  calendar: `<rect x='3' y='5' width='18' height='16' rx='2'/><path d='M3 10h18M8 3v4M16 3v4'/>`,
  trend: `<path d='M3 17l6-6 4 4 8-9M15 6h6v6'/>`,
  star: `<path d='M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'/>`,
  egg: `<path d='M12 3c3.5 0 6 6 6 10a6 6 0 0 1-12 0c0-4 2.5-10 6-10z'/><circle cx='12' cy='14' r='2'/>`,
  grip: `<path d='M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01'/>`,
  layers: `<path d='M12 3l9 5-9 5-9-5zM3 13l9 5 9-5'/>`,
  settings: `<path d='M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1'/><circle cx='15' cy='6' r='2'/><circle cx='9' cy='12' r='2'/><circle cx='17' cy='18' r='2'/>`
};

export const I = (n, c = 'h-5 w-5', sw = 2) =>
  `<svg viewBox='0 0 24 24' class='${c} shrink-0' fill='none' stroke='currentColor' stroke-width='${sw}' stroke-linecap='round' stroke-linejoin='round'>${PATHS[n]}</svg>`;

/* pose = [head, shoulder, hip, arms[[mid,end]], legs[[mid,end]]]; each exercise = [frameA, frameB, props] */
const CHAIR_R = `<path d='M42 38H60M44 38V56M58 38V56'/>`;
const CHAIR_L = `<path d='M2 40H17M4 40V56M15 40V56'/>`;
const TABLE = `<path d='M2 22H42M6 22V56M38 22V56'/>`;
const POSES = {
  pushup: [[[53, 25], [46, 30], [27, 41], [[[46, 43], [46, 54]]], [[[17, 47], [8, 54]]]], [[54, 45], [46, 46], [27, 50], [[[37, 44], [46, 54]]], [[[17, 52], [8, 54]]]], ''],
  kneepushup: [[[53, 25], [46, 30], [30, 40], [[[46, 43], [46, 54]]], [[[22, 54], [12, 46]]]], [[54, 45], [46, 47], [30, 50], [[[37, 45], [46, 54]]], [[[22, 54], [12, 49]]]], ''],
  pike: [[[47, 40], [41, 33], [24, 22], [[[44, 44], [47, 54]]], [[[17, 38], [10, 54]]]], [[48, 48], [42, 43], [24, 22], [[[36, 49], [47, 54]]], [[[17, 38], [10, 54]]]], ''],
  dips: [[[24, 14], [22, 24], [31, 40], [[[21, 31], [20, 38]]], [[[42, 43], [52, 54]]]], [[24, 24], [22, 33], [31, 50], [[[13, 35], [20, 38]]], [[[42, 52], [52, 54]]]], `<path d='M4 38H22M6 38V56M20 38V56'/>`],
  plank: [[[52, 27], [46, 32], [26, 38], [[[46, 52], [54, 52]]], [[[16, 46], [8, 54]]]], [[52, 26], [46, 31], [26, 36], [[[46, 52], [54, 52]]], [[[16, 45], [8, 54]]]], ''],
  hollow: [[[10, 46], [16, 48], [32, 53], [[[24, 44], [34, 43]]], [[[40, 43], [33, 49]]]], [[10, 45], [16, 47], [32, 53], [[[24, 43], [34, 40]]], [[[44, 46], [54, 40]]]], ''],
  sideplank: [[[50, 20], [44, 26], [26, 40], [[[44, 40], [44, 54]]], [[[17, 47], [8, 54]]]], [[50, 18], [44, 24], [26, 38], [[[44, 39], [44, 54]], [[47, 14], [48, 4]]], [[[17, 46], [8, 54]]]], ''],
  row: [[[8, 46], [14, 43], [32, 46], [[[14, 33], [14, 24]]], [[[42, 50], [52, 54]]]], [[8, 35], [14, 33], [32, 43], [[[22, 34], [14, 24]]], [[[42, 49], [52, 54]]]], TABLE],
  hang: [[[32, 23], [32, 28], [32, 43], [[[27, 18], [22, 8]], [[37, 18], [42, 8]]], [[[29, 50], [28, 56]], [[35, 50], [36, 56]]]], [[32, 19], [32, 24], [32, 39], [[[28, 16], [22, 8]], [[36, 16], [42, 8]]], [[[29, 47], [28, 53]], [[35, 47], [36, 53]]]], `<path d='M8 8H56'/>`],
  chairrow: [[[48, 22], [40, 26], [24, 34], [[[40, 38], [40, 48]], [[43, 33], [46, 38]]], [[[22, 45], [20, 56]]]], [[48, 22], [40, 26], [24, 34], [[[30, 26], [36, 32]], [[43, 33], [46, 38]]], [[[22, 45], [20, 56]]]], CHAIR_R],
  superman: [[[52, 50], [44, 52], [24, 52], [[[51, 52], [58, 52]]], [[[16, 52], [8, 52]]]], [[52, 41], [44, 46], [26, 52], [[[51, 41], [58, 38]]], [[[17, 48], [9, 42]]]], ''],
  iso: [[[8, 36], [14, 34], [32, 43], [[[21, 34], [14, 24]]], [[[42, 49], [52, 54]]]], [[8, 35], [14, 32], [32, 42], [[[22, 33], [14, 24]]], [[[42, 48], [52, 54]]]], TABLE],
  reverseplank: [[[8, 27], [16, 31], [34, 39], [[[14, 43], [14, 54]]], [[[44, 47], [52, 54]]]], [[8, 24], [16, 28], [34, 36], [[[14, 42], [14, 54]]], [[[44, 45], [52, 54]]]], ''],
  squat: [[[28, 9], [28, 17], [28, 34], [[[33, 24], [38, 22]]], [[[29, 45], [28, 56]]]], [[31, 27], [26, 33], [16, 46], [[[36, 30], [44, 29]]], [[[34, 46], [27, 56]]]], ''],
  bulgarian: [[[36, 9], [36, 17], [36, 32], [[[40, 24], [38, 31]]], [[[38, 44], [38, 56]], [[27, 37], [16, 40]]]], [[34, 21], [34, 29], [33, 43], [[[38, 35], [36, 42]]], [[[46, 45], [42, 56]], [[24, 50], [16, 40]]]], CHAIR_L],
  lunge: [[[22, 9], [22, 17], [22, 34], [[[26, 25], [30, 30]]], [[[27, 45], [30, 56]], [[18, 45], [14, 56]]]], [[28, 22], [28, 30], [27, 44], [[[32, 36], [34, 42]]], [[[39, 46], [38, 56]], [[22, 53], [13, 50]]]], ''],
  bridge: [[[8, 52], [14, 52], [28, 53], [[[22, 53], [30, 55]]], [[[36, 42], [40, 55]]]], [[8, 50], [14, 50], [30, 37], [[[22, 52], [30, 55]]], [[[40, 42], [42, 55]]]], ''],
  singlebridge: [[[8, 52], [14, 52], [28, 53], [[[22, 53], [30, 55]]], [[[36, 42], [40, 55]], [[38, 47], [50, 41]]]], [[8, 50], [14, 50], [30, 37], [[[22, 52], [30, 55]]], [[[40, 42], [42, 55]], [[42, 31], [54, 25]]]], ''],
  calf: [[[32, 9], [32, 17], [32, 33], [[[37, 26], [34, 32]]], [[[32, 45], [32, 56]]]], [[32, 5], [32, 13], [32, 29], [[[37, 22], [34, 28]]], [[[32, 41], [35, 52]]]], ''],
  legraise: [[[8, 50], [14, 52], [30, 53], [[[22, 53], [30, 55]]], [[[42, 50], [54, 46]]]], [[8, 50], [14, 52], [30, 53], [[[22, 53], [30, 55]]], [[[30, 40], [30, 28]]]], ''],
  rest: [[[32, 9], [32, 17], [32, 33], [[[26, 26], [25, 36]], [[38, 26], [39, 36]]], [[[30, 45], [29, 56]], [[34, 45], [35, 56]]]], [[32, 9], [32, 17], [32, 33], [[[21, 21], [16, 29]], [[43, 21], [48, 29]]], [[[30, 45], [29, 56]], [[34, 45], [35, 56]]]], '']
};

export const FIGURES = Object.keys(POSES);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const padTo = (list, n) => { const o = list.slice(); while (o.length < n) o.push(o[o.length - 1]); return o; };
const pt = p => p[0].toFixed(1) + ',' + p[1].toFixed(1);

/* normalise both frames to the same limb count so every joint can be tweened */
const cache = {};
function prep(kind) {
  if (cache[kind]) return cache[kind];
  const [a, b, props] = POSES[kind];
  const na = Math.max(a[3].length, b[3].length), nl = Math.max(a[4].length, b[4].length);
  const fix = p => ({ h: p[0], s: p[1], p: p[2], arms: padTo(p[3], na), legs: padTo(p[4], nl) });
  return (cache[kind] = { A: fix(a), B: fix(b), props });
}

function poseAt(f, t) {
  const s = lerp(f.A.s, f.B.s, t), p = lerp(f.A.p, f.B.p, t), h = lerp(f.A.h, f.B.h, t);
  const limbs = (la, lb, from) => la.map((c, i) => {
    const d = lb[i];
    return `<polyline points='${pt(from)} ${pt(lerp(c[0], d[0], t))} ${pt(lerp(c[1], d[1], t))}'/>`;
  }).join('');
  return limbs(f.A.arms, f.B.arms, s) + limbs(f.A.legs, f.B.legs, p) +
    `<line x1='${s[0].toFixed(1)}' y1='${s[1].toFixed(1)}' x2='${p[0].toFixed(1)}' y2='${p[1].toFixed(1)}' stroke-width='5.5'/>` +
    `<circle cx='${h[0].toFixed(1)}' cy='${h[1].toFixed(1)}' r='4.6' fill='currentColor' stroke='none'/>`;
}

export function figure(kind, cls = 'h-12 w-12', anim = false) {
  const f = prep(kind);
  return `<svg viewBox='0 0 64 64' class='fig ${cls} shrink-0' data-fig='${kind}' ${anim ? "data-anim='1'" : ''} stroke='currentColor' fill='none' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'>` +
    `<path d='M2 57H62' stroke-width='2' opacity='.25'/><ellipse cx='32' cy='57' rx='22' ry='1.8' fill='currentColor' stroke='none' opacity='.12'/>` +
    `<g opacity='.4' stroke-width='2.5'>${f.props}</g><g class='pose'>${poseAt(f, 0)}</g></svg>`;
}

/* ease with a short hold at both ends: 0 -> 1 -> 0 over one period */
const PERIOD = 2600;
export const wave = ms => {
  const u = (ms % PERIOD) / PERIOD;
  const x = u < 0.5 ? u * 2 : 2 - u * 2;
  const k = Math.min(1, Math.max(0, (x - 0.12) / 0.76));
  return k * k * (3 - 2 * k);
};
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

/* t: 0 = start pose, 1 = working pose */
export function animateFigures(t) {
  if (reduce.matches) return;
  document.querySelectorAll('svg[data-anim]').forEach(svg => {
    const g = svg.querySelector('.pose');
    if (g) g.innerHTML = poseAt(prep(svg.dataset.fig), t);
  });
}
