import { describe, expect, it } from 'vitest';
import { bestTotal, createSave, parseSave, recordResult } from '../src/systems/SaveData.js';

describe('save data', () => {
  it('starts fresh when nothing or nonsense is stored', () => {
    for (const text of [null, '', 'not json', '7', 'null']) expect(parseSave(text)).toEqual(createSave());
  });

  it('keeps the good parts of a damaged save', () => {
    const data = parseSave(JSON.stringify({ unlocked: ['1-2', 9], best: { '1-1': 500, '1-2': 'x' }, settings: { sound: false, shake: 'no' } }));
    expect(data.unlocked).toEqual(['1-1', '1-2']);
    expect(data.best).toEqual({ '1-1': 500 });
    expect(data.settings).toEqual({ sound: false, shake: true, lang: 'en' });
  });

  it('keeps the best score and unlocks the next level once', () => {
    const data = createSave();
    recordResult(data, { world: '1-1', total: 900, next: '1-2' });
    recordResult(data, { world: '1-1', total: 100, next: '1-2' });
    recordResult(data, { world: '1-2', total: 50, next: null });
    expect(data.unlocked).toEqual(['1-1', '1-2']);
    expect(bestTotal(data)).toBe(950);
  });
});
