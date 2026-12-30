import Phaser from 'phaser';
import enemies from '../data/enemies.json';

// Yellow blob: walks back and forth, turning at walls and ledge edges.
export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, kind, x, groundY, map) {
    const settings = enemies[kind];
    super(scene, x, groundY - 14, settings.texture, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.settings = settings;
    this.map = map;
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
    return Boolean(this.map.getTileAt(column, row, false, 'terrain'));
  }

  // Knocked flying by the shovel.
  kill(direction) {
    this.alive = false;
    this.anims.stop();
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
