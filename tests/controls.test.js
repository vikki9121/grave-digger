import { describe, expect, it } from 'vitest';
import { actionsFor } from '../src/systems/gamepad.js';
import * as pad from '../src/systems/virtualPad.js';

const buttons = (...down) => Array.from({ length: 16 }, (_, i) => ({ pressed: down.includes(i) }));

describe('touch and gamepad', () => {
  it('reports a press once, and stays held until every source lets go', () => {
    const presses = [];
    const stop = pad.onPress((action) => presses.push(action));
    pad.set('touch', 'jump', true);
    pad.set('touch', 'jump', true);
    pad.set('gamepad', 'jump', true);
    pad.set('touch', 'jump', false);
    expect(pad.isHeld('jump')).toBe(true);
    pad.set('gamepad', 'jump', false);
    expect(pad.isHeld('jump')).toBe(false);
    expect(presses).toEqual(['jump', 'jump']);
    stop();
  });

  it('maps buttons and the stick to actions', () => {
    expect([...actionsFor({ buttons: buttons(0, 2), axes: [0, 0] })].sort()).toEqual(['attack', 'confirm', 'jump']);
    expect([...actionsFor({ buttons: buttons(), axes: [-0.9, 0.2] })]).toEqual(['left']);
  });
});
