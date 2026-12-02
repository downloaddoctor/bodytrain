/* Static content: workout blocks, food cycle, progression, rules */
export const COLORS = {
  A: { hex: '#fb7185', t: 'text-rose-300', bg: 'bg-rose-500', card: 'border-rose-500/30 bg-rose-500/10' },
  B: { hex: '#38bdf8', t: 'text-sky-300', bg: 'bg-sky-500', card: 'border-sky-500/30 bg-sky-500/10' },
  C: { hex: '#34d399', t: 'text-emerald-300', bg: 'bg-emerald-500', card: 'border-emerald-500/30 bg-emerald-500/10' },
  R: { hex: '#94a3b8', t: 'text-slate-300', bg: 'bg-slate-500', card: 'border-slate-500/30 bg-slate-500/10' }
};

export const BLOCKS = [
  {
    key: 'A', name: 'Push + Core', icon: 'flame', exercises: [
      { min: 1, name: 'Push-Ups', target: '2–3 slow reps', note: 'Full depth, stop 1 rep short', icon: 'pushup' },
      { min: 2, name: 'Knee Push-Ups', target: '3–4 reps', note: 'Slow 3s down', icon: 'kneepushup' },
      { min: 3, name: 'Wall Pike Push-Ups', target: '3–5 reps', note: 'Hands on wall, feet planted', icon: 'pike' },
      { min: 4, name: 'Chair Dips', target: '3–5 reps', note: 'Stable chair, elbows back', icon: 'dips' },
      { min: 5, name: 'Plank (knees OK)', target: '5–6s × 3', note: 'Straight body line', icon: 'plank' },
      { min: 6, name: 'Hollow-Body Tuck', target: '5s × 3', note: 'Low back pressed flat', icon: 'hollow' },
      { min: 7, name: 'Side Plank — Left', target: '4–5s × 2', note: 'From knees if needed', icon: 'sideplank' },
      { min: 8, name: 'Side Plank — Right', target: '4–5s × 2', note: 'Switch sides', icon: 'sideplank' },
      { min: 9, name: 'Rest & Shake Out', target: '—', note: 'Breathe, reset', icon: 'rest' },
      { min: 10, name: 'Finisher: Max Knee Push-Ups', target: 'To absolute failure', note: 'Push until form breaks', icon: 'kneepushup' }
    ]
  },
  {
    key: 'B', name: 'Pull + Grip', icon: 'dumbbell', exercises: [
      { min: 1, name: 'Inverted Rows', target: '2–3 reps', note: 'Raise table = easier', icon: 'row' },
      { min: 2, name: 'Inverted Rows (harder)', target: '2–3 reps', note: 'Feet further forward', icon: 'row' },
      { min: 3, name: 'Dead Hang', target: '5–8s × 3', note: 'Shoulders relaxed', icon: 'hang' },
      { min: 4, name: 'Towel Hang', target: '5s × 3', note: 'Grip practice', icon: 'hang' },
      { min: 5, name: 'Single-Arm Chair Rows', target: '3–4 per arm', note: 'Support hand on chair', icon: 'chairrow' },
      { min: 6, name: 'Superman Hold', target: '5–6s × 3', note: 'Lift arms + legs', icon: 'superman' },
      { min: 7, name: 'Isometric Pull Hold', target: '3–4s × 3', note: 'Top of row, squeeze', icon: 'iso' },
      { min: 8, name: 'Reverse Plank Hold', target: '5s × 3', note: 'Chest up, straight body', icon: 'reverseplank' },
      { min: 9, name: 'Rest & Shake Out', target: '—', note: 'Roll shoulders, breathe', icon: 'rest' },
      { min: 10, name: 'Finisher: Max Dead Hang', target: 'As long as possible', note: 'Try to beat last time', icon: 'hang' }
    ]
  },
  {
    key: 'C', name: 'Legs + Core', icon: 'legs', exercises: [
      { min: 1, name: 'Bodyweight Squats', target: '6–7 reps', note: 'Full depth', icon: 'squat' },
      { min: 2, name: 'Slow Squats', target: '5–6 reps', note: '3s down, control', icon: 'squat' },
      { min: 3, name: 'Bulgarian Split Squat — L', target: '3–4 reps', note: 'Hold chair for balance', icon: 'bulgarian' },
      { min: 4, name: 'Bulgarian Split Squat — R', target: '3–4 reps', note: 'Switch legs', icon: 'bulgarian' },
      { min: 5, name: 'Stationary Lunges', target: '4–5 per leg', note: 'Front knee over ankle', icon: 'lunge' },
      { min: 6, name: 'Glute Bridges', target: '8–10 reps', note: 'Squeeze at top', icon: 'bridge' },
      { min: 7, name: 'Single-Leg Glute Bridge — L', target: '3–4 reps', note: 'Other leg extended', icon: 'singlebridge' },
      { min: 8, name: 'Single-Leg Glute Bridge — R', target: '3–4 reps', note: 'Switch legs', icon: 'singlebridge' },
      { min: 9, name: 'Calf Raises', target: '10–12 reps', note: 'Slow up & down', icon: 'calf' },
      { min: 10, name: 'Finisher: Lying Leg Raises', target: 'Max slow reps', note: 'Press low back down', icon: 'legraise' }
    ]
  }
];

/* advanced variations, available in the add-exercise list for people past the Elite caps */
export const EXTRA = [
  {
    key: 'A', exercises: [
      { name: 'Diamond Push-Ups', target: '3–5 reps', note: 'Hands under chest, elbows tight', icon: 'pushup' },
      { name: 'Decline Push-Ups', target: '3–5 reps', note: 'Feet on a chair', icon: 'pushup' },
      { name: 'Archer Push-Ups', target: '2–3 per arm', note: 'Shift weight to one arm', icon: 'pushup' },
      { name: 'One-Arm Push-Up Negatives', target: '2–3 per arm', note: 'Lower for 5s, push up with both hands', icon: 'pushup' }
    ]
  },
  {
    key: 'B', exercises: [
      { name: 'One-Arm Inverted Row', target: '2–3 per arm', note: 'Feet far forward, pull to chest', icon: 'chairrow' },
      { name: 'Archer Inverted Rows', target: '2–3 per arm', note: 'One arm pulls, the other stays straight', icon: 'row' },
      { name: 'Hanging Knee Raises', target: '4–5 reps', note: 'No swinging', icon: 'hang' }
    ]
  },
  {
    key: 'C', exercises: [
      { name: 'Pistol Squat (assisted) — L', target: '2–3 reps', note: 'Hold a door frame', icon: 'squat' },
      { name: 'Pistol Squat (assisted) — R', target: '2–3 reps', note: 'Switch legs', icon: 'squat' },
      { name: 'Jump Squats', target: '5–6 reps', note: 'Land softly', icon: 'squat' },
      { name: 'Single-Leg Calf Raises', target: '6–8 per leg', note: 'Slow up and down', icon: 'calf' }
    ]
  }
];

export const META = { A: BLOCKS[0], B: BLOCKS[1], C: BLOCKS[2], R: { key: 'R', name: 'Rest Day', icon: 'moon', exercises: [] } };

export const WEEK = [
  { d: 'Mon', k: 'A' }, { d: 'Tue', k: 'B' }, { d: 'Wed', k: 'C' }, { d: 'Thu', k: 'A' },
  { d: 'Fri', k: 'B' }, { d: 'Sat', k: 'C' }, { d: 'Sun', k: 'R' }
];

export const FOOD_DAYS = [
  {
    title: 'Day 1 — Normal', protein: '≈ 54–62 g', color: 'border-sky-500/30 bg-sky-500/5', meals: [
      { t: 'Morning', i: 'sunrise', d: '4 ghee roti + dal' },
      { t: 'Evening', i: 'sunset', d: '4 ghee roti + dal + 1 cup curd' },
      { t: 'Night', i: 'moon', d: '1 glass warm milk' }
    ]
  },
  {
    title: 'Day 2 — Soy', protein: '≈ 87–100 g', color: 'border-amber-500/30 bg-amber-500/5', meals: [
      { t: 'Morning', i: 'sunrise', d: '4 ghee roti + soya chunk curry (50–75 g dry)' },
      { t: 'Evening', i: 'sunset', d: '4 ghee roti + dal + 1 cup curd' },
      { t: 'Night', i: 'moon', d: '1 glass warm milk' }
    ]
  }
];

export const LADDER = [
  { metric: 'Push-Ups', start: 3, end: 10, unit: 'reps', color: '#fb7185' },
  { metric: 'Plank Hold', start: 5, end: 25, unit: 'seconds', color: '#fbbf24' },
  { metric: 'Squats', start: 9, end: 20, unit: 'reps', color: '#34d399' }
];

export const RULES = [
  'Near-failure on every set — stop 1–2 reps short',
  'Slow 3-second negatives on every rep',
  'Full range of motion — deep squats, chest-to-floor push-ups',
  'Add 1–2 reps (or 3–5s on holds) every week',
  'Never skip soy day — it is your biggest protein spike',
  'Milk every night — non-negotiable',
  'Sleep 7+ hours — muscle builds while you sleep',
  'Breakfast within 30–60 minutes after training'
];

export const WARM = ['Arm circles — forward', 'Arm circles — backward', 'Leg swings — left leg', 'Leg swings — right leg'];
