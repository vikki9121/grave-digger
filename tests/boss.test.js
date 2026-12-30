import { describe, expect, it } from 'vitest';
import { createHourglass, isVulnerable, stepHourglass } from '../src/entities/hourglass.js';
import { levelResult } from '../src/systems/Score.js';

const durations = { cooldown: 100, warning: 50, active: 80 };

describe('hourglass', () => {
  it('cycles cooldown, warning, active and back', () => {
    const glass = createHourglass();
    expect(stepHourglass(glass, 99, durations)).toBe('cooldown');
    expect(stepHourglass(glass, 1, durations)).toBe('warning');
    expect(stepHourglass(glass, 50, durations)).toBe('active');
    expect(stepHourglass(glass, 80, durations)).toBe('cooldown');
  });

  it('shields the reaper only while active', () => {
    expect(isVulnerable({ phase: 'cooldown' })).toBe(true);
    expect(isVulnerable({ phase: 'warning' })).toBe(true);
    expect(isVulnerable({ phase: 'active' })).toBe(false);
  });
});

describe('level result', () => {
  it('adds a bonus for every whole second left', () => {
    expect(levelResult({ kills: 4, points: 700 }, 42.2)).toEqual({ kills: 4, points: 700, timeBonus: 430, total: 1130 });
  });
});
