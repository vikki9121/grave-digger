import Phaser from 'phaser';
import { KEYS } from '../config.js';
import * as pad from './virtualPad.js';

// Turns keys into game actions. A press is remembered until the next physics
// step reads it, so quick taps are never lost.
export default class Input {
  constructor(scene) {
    this.keys = {};
    this.queued = {};
    for (const [action, names] of Object.entries(KEYS)) {
      this.keys[action] = names.map((name) => scene.input.keyboard.addKey(name));
      // a key still held from the last screen must not count as a new press
      for (const key of this.keys[action]) key.on('down', (_, event) => { if (!event.repeat) this.queued[action] = true; });
    }
    releaseOnBlur(scene);
    const stop = pad.onPress((action) => { if (scene.scene.isActive()) this.queued[action] = true; });
    scene.events.once('shutdown', stop);
  }

  // Forgets presses that arrived while nothing could act on them.
  clear() {
    this.queued = {};
  }

  held(action) {
    return pad.isHeld(action) || this.keys[action].some((key) => key.isDown);
  }

  takePress(action) {
    const pressed = Boolean(this.queued[action]);
    this.queued[action] = false;
    return pressed;
  }
}

// Phaser drops its own blur handler for every scene once any scene shuts down,
// which would leave keys stuck after a retry. So each scene keeps its own.
function releaseOnBlur(scene) {
  const release = () => scene.input.keyboard.resetKeys();
  scene.game.events.on(Phaser.Core.Events.BLUR, release);
  scene.events.once('shutdown', () => scene.game.events.off(Phaser.Core.Events.BLUR, release));
}
