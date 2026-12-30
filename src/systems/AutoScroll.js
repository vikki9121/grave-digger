import { VIEW } from '../config.js';

// The view keeps moving on its own; falling behind the left edge costs a life.
export default class AutoScroll {
  constructor(scene, speed, levelWidth) {
    this.scene = scene;
    this.speed = speed;
    this.max = levelWidth - VIEW.width;
    scene.cameras.main.stopFollow();
    this.rewind();
  }

  // Starts again a little behind the spawn point.
  rewind() {
    const camera = this.scene.cameras.main;
    camera.scrollX = Math.max(0, Math.min(this.max, this.scene.player.spawn.x - 160));
  }

  step(dt, player, onLeftBehind) {
    const camera = this.scene.cameras.main;
    // a minimum pace: running ahead pulls the view along, so jumps keep their reach
    const paced = camera.scrollX + this.speed * dt;
    camera.scrollX = Math.min(this.max, Math.max(paced, player.x - VIEW.width / 2));
    if (player.body.right < camera.scrollX) onLeftBehind();
  }
}
