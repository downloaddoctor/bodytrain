PROJECT
 BodyTrain — static multi-file ES-module PWA, endless bodyweight plan with auto-timed guided routine
 no build step, no backend, no package manager

DIRECTORY
 css/ — stylesheet
 js/ — ES modules
 # root holds index.html, sw.js, manifest, icon

ENTRY-POINTS
 index.html — shell, loads tailwind CDN, css/app.css, js/main.js (type=module)
 js/main.js — wires modules, setInterval(tick,250), rAF paint loop, registers sw.js
 sw.js — network-first fetch, cache fallback, cache bt-v14 (update A list when adding files)
 manifest.webmanifest → icon.svg
 serve: python -m http.server (modules and SW need http, not file://)

MODULES
 css/app.css — mobile overrides (17px root, 44px+ touch targets, stronger contrast, .dock fixed run controls, fluid #phase/#cnt), body gradient, keyframes: rise stage-in pop trophy bar breathe float urgent confetti
 js/state.js — S (persisted), UI (view, sel, fresh, prevPct, month, edit); weekN uncapped; weekKeys/kindOf/weekTotal read S.week schedule, date helpers, streak, resetPlan, best(metric), weekCount
 js/data.js — COLORS BLOCKS META WEEK FOOD_DAYS LADDER RULES WARM (defaults; plan.js overlays user edits)
 js/icons.js — I() line icons; figure() stick figures; animateFigures(ms) tweens frameA→frameB each rAF
 js/audio.js — beep, say, buzz, unlock, wake lock
 js/coach.js — adapt(ex) raises Push-Ups/Plank/Squats targets from logged bests unless the user set reps (ex.fixed); parse(exercise target)→plan; coachAt(stage, elapsedSec)→{phase,kind,count,sub,idx,t}; 3s lead then DOWN/UP reps (3–6s each) or HOLD×sets; t drives figure pose (0 start, 1 working)
 js/engine.js — R state, buildStages, startRun, enter(i, base), finish, tick; hooks.render injected
 js/views.js — home/run/done/plan/edit/settings/streak markup (edit = schedule + block editor: pick from LIB, set reps), navBar (Today Streak Plan Settings), render(), paintRun() per-frame ring + clock + breathing label
 js/actions.js — ACT map + bind() delegated click on data-act and change on data-f (editor fields)
 js/plan.js — LIB fixed exercise library (from data BLOCKS, key = origin block → icon colour, unit + default reps); LEVELS beginner 1× / medium 1.5× / expert 2.2× / elite 3× default reps (capped to fit exSec), setLevel clears custom reps; block(k) = default or user's picked exercises, reps = user's own else level-scaled; planBlocks, weekPlan, ensure(k) copy-on-edit, resetBlock; used by engine, views, actions
 js/backup.js — exportJson/importJson of S as pretty JSON; downloadBackup (.json file), pickBackup (file input restore); used by actions

ARCHITECTURE
 import graph: main → engine, views, icons, audio, actions, state; views → engine, plan; engine → audio, data, state, plan, coach; plan → state, data; actions → engine, views, plan, backup, state
 engine never imports views; it calls hooks.render (set in main)
 view machine: home → run → done → home; streak, plan, settings via navBar; edit (plan customizer) opened from plan/settings
 engine buildStages uses plan.block(k); exercise duration S.exSec; finisher = name starts with Finisher
 stages: wake(manual) → med(timer, breathing orb 4s in/6s out) → warm(timer) → ready(15s) → N ex(S.exSec s each, N = block length) → eat(manual)
 rest day R: wake → med → rest → eat
 timers use endAt timestamps; chained stages pass previous endAt as base (no drift)
 UI.fresh gates entrance animations so timer re-renders do not replay them

SCHEMA
 localStorage bt:v1 — done{YYYY-MM-DD:true} log{YYYY-MM-DD:{metric:n}} sound voice cycle medMin warmMin exSec level(beginner|medium|expert|elite) week[7 of A|B|C|R]|null custom{A|B|C:{exercises[{name,reps?}]}}|null start

ENV
 none; tailwind via https://unpkg.com/@tailwindcss/browser@4 (cached by sw.js)
