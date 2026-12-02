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
 sw.js — network-first fetch, cache fallback, cache bt-v8 (update A list when adding files)
 manifest.webmanifest → icon.svg
 serve: python -m http.server (modules and SW need http, not file://)

MODULES
 css/app.css — mobile overrides (17px root, 44px+ touch targets, stronger contrast, .dock fixed run controls, fluid #phase/#cnt), body gradient, keyframes: rise stage-in pop trophy bar breathe float urgent confetti
 js/state.js — S (persisted), UI (view, sel, fresh, prevPct, month); weekN uncapped, date helpers, streak, resetPlan, best(metric), weekCount
 js/data.js — COLORS BLOCKS META WEEK FOOD_DAYS LADDER RULES WARM
 js/icons.js — I() line icons; figure() stick figures; animateFigures(ms) tweens frameA→frameB each rAF
 js/audio.js — beep, say, buzz, unlock, wake lock
 js/coach.js — adapt(ex) raises Push-Ups/Plank/Squats targets from logged bests; parse(exercise target)→plan; coachAt(stage, elapsedSec)→{phase,kind,count,sub,idx,t}; 3s lead then DOWN/UP reps (3–6s each) or HOLD×sets; t drives figure pose (0 start, 1 working)
 js/engine.js — R state, buildStages, startRun, enter(i, base), finish, tick; hooks.render injected
 js/views.js — home/run/done/plan/settings/streak markup, navBar (Today Streak Plan Settings), render(), paintRun() per-frame ring + clock + breathing label
 js/actions.js — ACT map + bind() delegated click on data-act
 js/backup.js — exportJson/importJson of S (clipboard backup, prompt restore); used by actions

ARCHITECTURE
 import graph: main → engine, views, icons, audio, actions, state; views → engine; engine → audio, data, state
 engine never imports views; it calls hooks.render (set in main)
 view machine: home → run → done → home; streak, plan, settings via navBar
 stages: wake(manual) → med(timer, breathing orb 4s in/6s out) → warm(timer) → ready(15s) → 10 ex(60s) → eat(manual)
 rest day R: wake → med → rest → eat
 timers use endAt timestamps; chained stages pass previous endAt as base (no drift)
 UI.fresh gates entrance animations so timer re-renders do not replay them

SCHEMA
 localStorage bt:v1 — done{YYYY-MM-DD:true} log{YYYY-MM-DD:{metric:n}} sound voice cycle medMin warmMin start

ENV
 none; tailwind via https://unpkg.com/@tailwindcss/browser@4 (cached by sw.js)
