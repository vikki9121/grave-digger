import { describe, expect, it } from 'vitest';
import { createAttack, stepAttack } from '../src/entities/attack.js';
import { createHealth, loseLife, refill, takeHit, tickHealth } from '../src/systems/Health.js';

const swing = { windup: 100, strike: 100, recover: 100 };

describe('shovel swing', () => {
  it('goes through windup, strike and recover, then is ready again', () => {
    const attack = createAttack();
    expect(stepAttack(attack, true, 50, swing)).toBe('windup');
    expect(stepAttack(attack, false, 100, swing)).toBe('strike');
    expect(stepAttack(attack, false, 100, swing)).toBe('recover');
    expect(stepAttack(attack, false, 100, swing)).toBe('ready');
  });

  it('ignores presses in the middle of a swing', () => {
    const attack = createAttack();
    stepAttack(attack, true, 10, swing);
    stepAttack(attack, true, 100, swing);
    expect(attack.phase).toBe('strike');
  });
});

describe('health', () => {
  const start = () => createHealth({ lives: 3, hits: 3 });

  it('gives a moment of safety after a hit', () => {
    const health = start();
    expect(takeHit(health, 1000)).toBe('hurt');
    expect(takeHit(health, 1000)).toBe('ignored');
    tickHealth(health, 1000);
    expect(takeHit(health, 1000)).toBe('hurt');
  });

  it('dies on the third hit and refills after respawn', () => {
    const health = start();
    takeHit(health, 0);
    takeHit(health, 0);
    expect(takeHit(health, 0)).toBe('died');
    expect(loseLife(health)).toBe(true);
    refill(health, 500);
    expect(health).toMatchObject({ lives: 2, hits: 3, safeMs: 500 });
  });

  it('reports when no lives are left', () => {
    const health = start();
    loseLife(health);
    loseLife(health);
    expect(loseLife(health)).toBe(false);
    expect(health.lives).toBe(0);
  });
});
