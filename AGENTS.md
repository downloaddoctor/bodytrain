PROJECT
 BodyTrain — static multi-file ES-module PWA, endless bodyweight plan with auto-timed guided routine
 no build step, no backend, no package manager

DIRECTORY
 css/ — stylesheet
 js/ — ES modules
 # root holds index.html, sw.js, manifest, icon

ENTRY-POINTS
 index.html — shell, loads tailwind CDN, css/app.css, js/main.js (type=module)
 js/main.js — wires modules, setInterval(tick,250), rAF paint loop, registers sw.js (auto-update, reload toast on controllerchange)
 sw.js — network-first fetch, cache fallback, cache bt-v21 (update A list when adding files), notificationclick (focus app + postMessage DRINK, or open ./?drink=1), message listener (SKIP_WAITING)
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
 js/views.js — home/run/done/plan/edit/settings/streak markup (edit = schedule + block editor: pick from LIB, set reps), navBar (Today Streak Stats Plan Settings), statsView, brk rest stage, edit drag handles (data-drag/data-row) + max cap, plan exercise rows open demo modal, render(), paintRun() per-frame ring + clock + breathing label
 js/actions.js — ACT map + bind() delegated click on data-act and change on data-f (editor fields); demo opens exercise modal
 js/plan.js — LIB fixed exercise library (from data BLOCKS, key = origin block → icon colour, unit + default reps); LEVELS beginner 1× / medium 1.5× / expert 2.2× / elite 3× default reps (capped to fit exSec), setLevel clears custom reps; block(k) = default or user's picked exercises, reps = user's own else level-scaled; planBlocks, weekPlan, ensure(k) copy-on-edit, resetBlock; used by engine, views, actions
 js/backup.js — exportJson/importJson of S as pretty JSON; downloadBackup (.json file), pickBackup (file input restore); importJson merges extraDefaults + validates new fields; used by actions
 js/stats.js — statsSections() for Stats view (streak stats, 20-week heatmap, SVG charts, records, 7/30-day summary, volume by group, level readiness, badges, body log); sumVol(days); suggestion() from RPE avg → autoprog dir
 js/extras.js — toast(msg, action) outside #app; homeHtml (deload/backup notices, water+protein), rpeHtml, settingsHtml (deload, reminder, cloud sync); toggleReminder + checkReminder loop; notify(title, body, tag, drink) (drink adds 'I drank' action, tap logs +1 glass); logWater(n); toggleMeal(i, on, fi) adds MEAL_P grams to S.protein and S.eaten; mealsHtml(fd) per-meal Ate buttons; initNotifyClicks(render) handles SW DRINK message and ?drink=1; toggleWater + checkWater (every N min 07:00–22:00 until 8 glasses); waterAfterTraining (engine calls on cool stage); syncUp/syncDown/autoSync (user's own PUT/GET JSON endpoint); pickPhoto; shareCard PNG; checkUpdate (SW force refresh); showDemo (exercise demo modal, animated figure); initDrag(move); initExtras(render) handles data-f body|remtime|syncurl

ARCHITECTURE
 import graph: main → engine, views, icons, audio, actions, state; views → engine, plan, stats, extras; engine → audio, data, state, plan, coach, extras; plan → state, data; extras → state, backup, icons, stats, data; stats → state, data, plan; actions → engine, views, plan, backup, state, stats, extras; main also → extras (initDrag(moveTo), initExtras, initNotifyClicks, toast)
 engine never imports views; it calls hooks.render (set in main)
 view machine: home → run → done → home; streak, plan, settings via navBar; edit (plan customizer) opened from plan/settings
 engine buildStages uses plan.block(k); exercise duration S.exSec; finisher = name starts with Finisher
 stages: wake(manual) → med(timer, breathing orb 4s in/6s out) → warm(timer) → ready(15s) → N ex(S.exSec s each, N = block length; k:'brk' rest of S.restSec between exercises except around Rest & Shake Out); finish writes S.vol[day] and calls autoSync; every 5th week is deload (isDeload, reps ×0.6, adapt skipped) → cool(S.coolMin timer, rehydrate notice) → fresh(S.freshMin timer: brush, bathe) → eat(S.eatMin timer, shows meals); cool and fresh skipped on rest days; flex stages (fresh, eat, failure/max exercises; flag flex, optional sug seconds) have no fixed time: Start (act fgo → startFlex) counts up via flexEl, beep at suggestion, Stop/Finished moves on, actual time saved as s.took and used in S.vol minutes
 rest day R: wake → med → rest → eat
 timers use endAt timestamps; chained stages pass previous endAt as base (no drift)
 leaving wake stage → logWater(1); leaving eat stage → toggleMeal(0,true); once per stage (s.counted)
 UI.fresh gates entrance animations so timer re-renders do not replay them

SCHEMA
 localStorage bt:v1 — done{YYYY-MM-DD:true} log{YYYY-MM-DD:{metric:n}} sound voice cycle medMin warmMin exSec level(beginner|medium|expert|elite) week[7 of A|B|C|R]|null custom{A|B|C:{exercises[{name,reps?}]}}|null start restSec deload vol{date:{push,pull,legs,core,min}} rpe{date:1-10} body{date:{w,waist,chest,arm,thigh}} photos[{d,img}] water{date:n} protein{date:g} eaten{date:{mealName:g}} remind{on,time,last} sync{url} lastBackup coolMin freshMin eatMin waterRem{on,every,last}

ENV
 none; tailwind via https://unpkg.com/@tailwindcss/browser@4 (cached by sw.js)
