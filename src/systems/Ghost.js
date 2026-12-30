import { GHOST } from '../config.js';

// A friendly spook with a magnifying glass. Hidden ledges exist only near it.
export default class Ghost {
  constructor(scene, level) {
    this.scene = scene;
    const { x, y } = level.points.ghost;
    this.tiles = level.hidden.filterTiles((tile) => tile.index > 0);
    this.sprite = scene.add.image(x, y, 'ghost').setDepth(11).setAlpha(0.85);
    this.homeY = y;
    this.reveal();
    scene.physics.add.collider(scene.player, level.hidden);
  }

  step(dt, player) {
    const target = player.x + player.facing * GHOST.leadPx;
    this.sprite.x += (target - this.sprite.x) * Math.min(1, GHOST.follow * dt);
    this.sprite.y = this.homeY + Math.sin(this.scene.time.now / 400) * 8;
    this.reveal();
  }

  reveal() {
    for (const tile of this.tiles) {
      const near = Math.abs(tile.getCenterX() - this.sprite.x) < GHOST.radius;
      tile.setAlpha(near ? 1 : 0.08);
      // solid from above only, like other ledges
      tile.setCollision(false, false, near, false, false);
    }
  }
}
