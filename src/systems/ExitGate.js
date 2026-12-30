import { VIEW } from '../config.js';

// The way out of a level without a boss. It opens once the level's wave is over.
export default class ExitGate {
  constructor(scene, level) {
    this.scene = scene;
    this.wave = scene.wave;
    const { x, y } = level.points.exit;
    this.x = x;
    this.gate = scene.add.rectangle(x, y, 28, 64, 0x3a3050).setOrigin(0.5, 1).setStrokeStyle(2, 0x9a8fd0);
    if (this.wave.start) this.holdBack(scene, level);
  }

  // Until the wave is over the hero stays half a screen short of the map's end,
  // so every rider is seen coming.
  holdBack(scene, level) {
    const x = level.width - VIEW.width / 2;
    this.wall = scene.add.zone(x + 8, level.map.heightInPixels / 2, 16, level.map.heightInPixels * 2);
    scene.physics.add.existing(this.wall, true);
    scene.physics.add.collider(scene.player, this.wall);
  }

  get reachedExit() {
    return this.wave.done && this.scene.player.x >= this.x - 10;
  }

  step() {
    if (this.wall) this.wall.body.enable = !this.wave.done;
    this.gate.setFillStyle(this.wave.done ? 0x7dff9a : 0x3a3050);
  }

  restart() {}

  status() {
    return null;
  }
}
