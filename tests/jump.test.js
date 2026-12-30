import { describe, expect, it } from 'vitest';
import { createJumpState, stepJump } from '../src/entities/jump.js';

const rules = { coyoteMs: 100, bufferMs: 120 };
const STEP = 1000 / 60;

function run(state, input, steps = 1) {
  let result;
  for (let i = 0; i < steps; i++) {
    result = stepJump(state, { onGround: false, pressed: false, held: true, vy: 0, ...input }, STEP, rules);
  }
  return result;
}

describe('jump rules', () => {
  it('jumps when pressed on the ground', () => {
    expect(run(createJumpState(), { onGround: true, pressed: true }).jump).toBe(true);
  });

  it('still jumps just after walking off a ledge', () => {
    const state = createJumpState();
    run(state, { onGround: true });
    run(state, {}, 4);
    expect(run(state, { pressed: true }).jump).toBe(true);
  });

  it('allows exactly the configured coyote time', () => {
    const onStep = (n) => {
      const state = createJumpState();
      run(state, { onGround: true });
      run(state, {}, n - 1);
      return run(state, { pressed: true }).jump;
    };
    expect(onStep(6)).toBe(true); // 100ms
    expect(onStep(7)).toBe(false);
  });

  it('does not jump once coyote time has passed', () => {
    const state = createJumpState();
    run(state, { onGround: true });
    run(state, {}, 10);
    expect(run(state, { pressed: true }).jump).toBe(false);
  });

  it('remembers a press made just before landing', () => {
    const state = createJumpState();
    run(state, { pressed: true });
    run(state, {}, 3);
    expect(run(state, { onGround: true }).jump).toBe(true);
  });

  it('cuts the jump once when the button is released on the way up', () => {
    const state = createJumpState();
    run(state, { onGround: true, pressed: true });
    expect(run(state, { held: false, vy: -300 }).cut).toBe(true);
    expect(run(state, { held: false, vy: -100 }).cut).toBe(false);
  });
});
