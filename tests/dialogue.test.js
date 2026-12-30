import { describe, expect, it } from 'vitest';
import script from '../src/data/dialogue.json';
import { createDialogue, currentLine, graphemes, isBlocking, playScene, skipScene, stepDialogue, toggleLanguage } from '../src/systems/Dialogue.js';

const lines = [
  { speaker: 'digger', en: 'abc', ta: 'குழி' },
  { speaker: 'moon', en: 'de', ta: 'நிலா' },
];
const make = () => createDialogue({ msPerLetter: 10, holdMs: 100 });

describe('dialogue', () => {
  it('types one letter at a time', () => {
    const d = make();
    playScene(d, lines, { blocking: true });
    stepDialogue(d, 20);
    expect(currentLine(d)).toMatchObject({ shown: 2, done: false });
  });

  it('keeps Tamil letters and their vowel signs together', () => {
    expect(graphemes('குழி')).toEqual(['கு', 'ழி']);
  });

  it('finishes the line on the first press and moves on with the next', () => {
    const d = make();
    playScene(d, lines, { blocking: true });
    stepDialogue(d, 1, true);
    expect(currentLine(d)).toMatchObject({ text: 'abc', done: true });
    stepDialogue(d, 1, true);
    expect(currentLine(d).text).toBe('de');
  });

  it('waits for the player in a story scene but not in a taunt', () => {
    const story = make();
    playScene(story, lines, { blocking: true });
    stepDialogue(story, 5000);
    expect(currentLine(story).text).toBe('abc');
    const taunt = make();
    playScene(taunt, [lines[0]]);
    stepDialogue(taunt, 130);
    expect(currentLine(taunt)).toBeNull();
  });

  it('does not let a taunt interrupt a story scene', () => {
    const d = make();
    playScene(d, lines, { blocking: true });
    expect(playScene(d, [lines[1]])).toBe(false);
    skipScene(d);
    expect(isBlocking(d)).toBe(false);
  });

  it('queues a taunt behind the one on screen', () => {
    const d = make();
    playScene(d, [lines[0]]);
    playScene(d, [lines[1]]);
    expect(currentLine(d).text).toBe('abc');
    stepDialogue(d, 130);
    expect(currentLine(d).text).toBe('de');
  });

  it('keeps a finished line finished when the language changes', () => {
    const d = make();
    playScene(d, lines, { blocking: true });
    stepDialogue(d, 1, true);
    toggleLanguage(d);
    expect(currentLine(d)).toMatchObject({ text: 'குழி', done: true });
  });

  it('has English and Tamil for every line and speaker', () => {
    for (const line of Object.values(script.scenes).flat()) {
      expect(script.speakers[line.speaker]).toBeDefined();
      expect(line.en.length).toBeGreaterThan(0);
      expect(line.ta).toMatch(/[\u0B80-\u0BFF]/);
    }
  });
});
