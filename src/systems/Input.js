import { KEYS } from '../config.js';

// Turns keys into game actions. A press is remembered until the next physics
// step reads it, so quick taps are never lost.
export default class Input {
  constructor(scene) {
    this.keys = {};
    this.queued = {};
    for (const [action, names] of Object.entries(KEYS)) {
      this.keys[action] = names.map((name) => scene.input.keyboard.addKey(name));
      for (const key of this.keys[action]) key.on('down', () => { this.queued[action] = true; });
    }
  }

  held(action) {
    return this.keys[action].some((key) => key.isDown);
  }

  takePress(action) {
    const pressed = Boolean(this.queued[action]);
    this.queued[action] = false;
    return pressed;
  }
}
