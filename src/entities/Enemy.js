import Phaser from 'phaser';
import enemies from '../data/enemies.json';

// Yellow blob: walks back and forth, turning at walls and ledge edges.
export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, kind, x, groundY, map, isGrave) {
    const settings = enemies[kind];
    super(scene, x, groundY - 14, settings.texture, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.settings = settings;
    this.map = map;
    this.isGrave = isGrave;
    this.direction = -1;
    this.alive = true;
    this.body.setSize(24, 22).setOffset(4, 6);
    this.setCollideWorldBounds(true);
    createAnimation(scene, settings.texture);
    this.play(`${settings.texture}-walk`);
  }

  step() {
    if (!this.alive || !this.body.blocked.down) return;
    const { blocked } = this.body;
    const wall = this.direction < 0 ? blocked.left : blocked.right;
    if (wall || !this.hasFloorAhead()) this.direction *= -1;
    this.setVelocityX(this.direction * this.settings.speed);
    this.setFlipX(this.direction > 0);
  }

  hasFloorAhead() {
    const x = this.direction < 0 ? this.body.left - 2 : this.body.right + 2;
    const column = Math.floor(x / this.map.tileWidth);
    const row = Math.floor((this.body.bottom + 4) / this.map.tileHeight);
    // blobs don't notice dug graves, which is how they end up in them
    return this.isGrave(column, row) || Boolean(this.map.getTileAt(column, row, false, 'terrain'));
  }

  // Drops into a grave at x and leaves a little cross behind.
  bury(x) {
    this.stopActing();
    this.setVelocity(0, 0);
    this.body.enable = false;
    this.setDepth(-0.4);
    const { scene, y } = this;
    scene.tweens.add({ targets: this, x, y: y + 24, alpha: 0, duration: 450, onComplete: () => this.destroy() });
    const cross = [scene.add.rectangle(x, y - 20, 4, 18, 0xd8d4ee), scene.add.rectangle(x, y - 24, 14, 4, 0xd8d4ee)];
    scene.tweens.add({ targets: cross, y: '-=18', alpha: 0, delay: 250, duration: 700, onComplete: () => cross.forEach((part) => part.destroy()) });
  }

  // Removed without counting as a kill.
  vanish() {
    this.stopActing();
    this.body.enable = false;
    this.scene.tweens.add({ targets: this, alpha: 0, duration: 300, onComplete: () => this.destroy() });
  }

  stopActing() {
    this.alive = false;
    this.anims.stop();
  }

  // Knocked flying by the shovel.
  kill(direction) {
    this.stopActing();
    this.body.checkCollision.none = true;
    this.setCollideWorldBounds(false);
    this.setVelocity(direction * 160, -260);
    this.scene.tweens.add({ targets: this, angle: direction * 360, alpha: 0, duration: 600, onComplete: () => this.destroy() });
  }
}

function createAnimation(scene, texture) {
  const key = `${texture}-walk`;
  if (scene.anims.exists(key)) return;
  scene.anims.create({ key, frames: scene.anims.generateFrameNumbers(texture, { start: 0, end: 1 }), frameRate: 4, repeat: -1 });
}
