/* Entry point: wires modules, starts loops, registers the service worker */
import { UI } from './state.js';
import { R, hooks, tick, cur, leftNow, flexEl } from './engine.js';
import { render, paintRun, paintCoach } from './views.js';
import { animateFigures, wave } from './icons.js';
import { coachAt } from './coach.js';
import { unlock, lockScreen } from './audio.js';
import { bind, moveTo } from './actions.js';
import { initDrag, initExtras, initNotifyClicks, toast } from './extras.js';

hooks.render = render;
bind();
initDrag(moveTo);
initExtras(render);
initNotifyClicks(render);
document.addEventListener('pointerdown', unlock, { once: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && R.on) lockScreen(); });

/* logic keeps ticking even when rAF is throttled; visuals run at display rate */
setInterval(tick, 250);
function frame(now) {
  if (UI.view === 'run' && R.on) {
    paintRun();
    const s = cur();
    const c = s && s.k === 'ex' && (!s.flex || R.go) ? coachAt(s, s.flex ? flexEl() : (s.dur * 1000 - leftNow()) / 1000) : null;
    paintCoach(c);
    if (!R.paused) animateFigures(c && c.t != null ? c.t : wave(now - R.t0));
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

render();

if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
  const hadSw = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(reg => {
    const stage = () => { if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' }); };
    if (reg.waiting) stage();
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      if (!nw) return;
      nw.addEventListener('statechange', () => {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) stage();
      });
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadSw) { hadSw = true; return; }
      toast('A new version is loaded — reload to use it', { label: 'Reload', fn: () => location.reload() });
    });
    reg.update();
  }).catch(() => { });
}
