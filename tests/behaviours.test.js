import { describe, expect, it } from 'vitest';
import enemies from '../src/data/enemies.json';
import { behave, createMind } from '../src/entities/behaviours.js';

const sense = (extra) => ({ dx: -100, dy: 0, grounded: true, blocked: false, floorAhead: true, floorAt: () => true, ...extra });

describe('enemy behaviours', () => {
  it('yellow turns round at an edge', () => {
    expect(behave(createMind(), sense({ floorAhead: false }), enemies.yellow, 16).vx).toBe(50);
  });

  it('blue waits, then jumps at the hero', () => {
    const mind = createMind();
    expect(behave(mind, sense(), enemies.blue, 16).vy).toBeUndefined();
    expect(behave(mind, sense(), enemies.blue, 1300)).toEqual({ vx: -105, vy: -380 });
  });

  it('blue will not leap into a gap', () => {
    const action = behave(createMind(), sense({ floorAt: () => false }), enemies.blue, 1300);
    expect(action.vx).toBe(0);
  });

  it('red winds up before charging, and only at a hero it faces', () => {
    const mind = createMind();
    behave(mind, sense({ dx: 100 }), enemies.red, 16);
    expect(mind.mode).toBe('patrol');
    expect(behave(mind, sense(), enemies.red, 16).vx).toBe(0);
    behave(mind, sense(), enemies.red, 450);
    expect(behave(mind, sense(), enemies.red, 16).vx).toBe(-190);
  });

  it('green spits now and then when in range', () => {
    const mind = createMind();
    expect(behave(mind, sense(), enemies.green, 2600).spit).toBe(true);
    expect(behave(mind, sense(), enemies.green, 16).spit).toBeUndefined();
  });
});
