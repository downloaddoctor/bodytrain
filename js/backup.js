/* Backup: export and import progress as a JSON file */
import { S, save, keyOf, today } from './state.js';

export const exportJson = () => JSON.stringify(S, null, 2);

export function importJson(txt) {
  try {
    const o = JSON.parse(txt);
    if (!o || typeof o !== 'object' || !o.done || typeof o.done !== 'object') return false;
    Object.assign(S, { log: {}, week: null, custom: null, exSec: 60, level: 'beginner', start: keyOf(today()) }, o);
    if (typeof S.start !== 'string') S.start = keyOf(today());
    if (!S.log || typeof S.log !== 'object') S.log = {};
    ['medMin', 'warmMin', 'exSec'].forEach(k => { if (typeof S[k] !== 'number' || !isFinite(S[k])) S[k] = { medMin: 5, warmMin: 3, exSec: 60 }[k]; });
    save();
    return true;
  } catch (e) { return false; }
}

export function downloadBackup() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([exportJson()], { type: 'application/json' }));
  a.download = 'bodytrain-backup-' + keyOf(today()) + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function pickBackup(done) {
  const i = document.createElement('input');
  i.type = 'file';
  i.accept = 'application/json,.json';
  i.onchange = () => {
    const f = i.files && i.files[0];
    if (f) f.text().then(t => done(importJson(t)), () => done(false));
  };
  i.click();
}
