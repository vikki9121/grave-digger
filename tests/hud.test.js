import { describe, expect, it } from 'vitest';
import { addKill, createScore, padNumber } from '../src/systems/Score.js';
import { createTimer, displayTime, tickTimer } from '../src/systems/Timer.js';

describe('score', () => {
  it('counts kills and gives more for burying', () => {
    const score = createScore();
    addKill(score);
    addKill(score, { buried: true });
    expect(score).toEqual({ kills: 2, points: 400 });
  });

  it('pads the counter to three digits', () => {
    expect(padNumber(7)).toBe('007');
    expect(padNumber(1234)).toBe('1234');
  });
});

describe('timer', () => {
  it('rounds the shown time up', () => {
    const timer = createTimer(10);
    tickTimer(timer, 0.5);
    expect(displayTime(timer)).toBe(10);
  });

  it('reports running out exactly once and never goes negative', () => {
    const timer = createTimer(1);
    expect(tickTimer(timer, 0.6)).toBe(false);
    expect(tickTimer(timer, 0.6)).toBe(true);
    expect(tickTimer(timer, 0.6)).toBe(false);
    expect(timer.left).toBe(0);
  });
});
