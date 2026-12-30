import { VIEW, WAVE } from '../config.js';
import Enemy from '../entities/Enemy.js';

// The scooter chase: riders charge in from the right, one after another.
export default class Wave {
  constructor(scene, level) {
    this.scene = scene;
    this.level = level;
    this.start = level.points.wave;
    this.reset();
  }

  reset() {
    this.riders?.forEach((rider) => rider.alive && rider.vanish());
    this.riders = [];
    this.ms = 0;
    this.active = false;
  }

  // True when there is no wave, or every rider has come and gone.
  get done() {
    return !this.start || (this.riders.length === WAVE.count && this.riders.every((rider) => !rider.alive));
  }

  step(dtMs, player) {
    if (!this.start || this.done) return;
    if (!this.active) {
      if (player.x < this.start.x) return;
      this.active = true;
      this.ms = WAVE.everyMs - WAVE.firstAfterMs;
      this.scene.narrator.once('riders');
    }
    this.spawn(dtMs);
    this.retire();
  }

  spawn(dtMs) {
    if (this.riders.length >= WAVE.count) return;
    this.ms += dtMs;
    if (this.ms < WAVE.everyMs) return;
    this.ms = 0;
    const { map } = this.level;
    const x = this.scene.cameras.main.scrollX + VIEW.width + 30;
    const rider = new Enemy(this.scene, 'rider', x, this.start.y, map, () => false);
    this.riders.push(rider);
    this.scene.enemies.push(rider);
  }

  // Riders that got past leave the level.
  retire() {
    const left = this.scene.cameras.main.scrollX - 40;
    for (const rider of this.riders) if (rider.alive && rider.x < left) rider.vanish();
  }
}
