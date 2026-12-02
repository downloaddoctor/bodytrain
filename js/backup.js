/* Backup: export and import progress as JSON */
import { S, save, keyOf, today } from './state.js';

export const exportJson = () => JSON.stringify(S);

export function importJson(txt) {
  try {
    const o = JSON.parse(txt);
    if (!o || typeof o !== 'object' || !o.done || typeof o.done !== 'object') return false;
    Object.assign(S, { log: {}, start: keyOf(today()) }, o);
    save();
    return true;
  } catch (e) { return false; }
}
