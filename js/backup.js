/* Backup: export and import progress as a JSON file */
import { S, save, keyOf, today, extraDefaults } from './state.js';

export const exportJson = () => JSON.stringify(S, null, 2);

export function importJson(txt) {
  try {
    const o = JSON.parse(txt);
    if (!o || typeof o !== 'object' || !o.done || typeof o.done !== 'object') return false;
    Object.assign(S, { log: {}, week: null, custom: null, exSec: 60, level: 'beginner', start: keyOf(today()) }, extraDefaults(), o);
    ['vol', 'rpe', 'body', 'water', 'protein', 'eaten'].forEach(k => { if (!S[k] || typeof S[k] !== 'object' || Array.isArray(S[k])) S[k] = {}; });
    if (!Array.isArray(S.photos)) S.photos = [];
    if (!S.remind || typeof S.remind !== 'object') S.remind = extraDefaults().remind;
    if (!S.sync || typeof S.sync !== 'object') S.sync = { url: '' };
    if (typeof S.restSec !== 'number' || !isFinite(S.restSec)) S.restSec = 10;
    if (typeof S.lastBackup !== 'string') S.lastBackup = '';
    ['coolMin', 'freshMin', 'eatMin'].forEach(k => { if (typeof S[k] !== 'number' || !isFinite(S[k])) S[k] = extraDefaults()[k]; });
    if (!S.waterRem || typeof S.waterRem !== 'object') S.waterRem = extraDefaults().waterRem;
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
