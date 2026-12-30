import Phaser from 'phaser';
import enemies from '../data/enemies.json';
import { behave, createMind } from './behaviours.js';

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, kind, x, groundY, map, isGrave) {
    const settings = enemies[kind];
    const rides = settings.behaviour === 'ride';
    super(scene, x, groundY - (rides ? 20 : 14), settings.texture, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.settings = settings;
    this.map = map;
    this.isGrave = isGrave;
    this.mind = createMind();
    this.alive = true;
    this.rides = rides;
    if (rides) {
      this.body.setAllowGravity(false);
      this.body.setSize(36, 34).setOffset(6, 6);
    } else {
      this.body.setSize(24, 22).setOffset(4, 6);
      this.setCollideWorldBounds(true);
    }
    createAnimation(scene, settings.texture);
    this.play(`${settings.texture}-walk`);
  }

  // Returns true when the enemy wants to spit at the hero.
  step(dtMs, hero) {
    if (!this.alive) return false;
    if (this.rides) {
      this.setVelocityX(-this.settings.speed);
      return false;
    }
    if (this.y > this.map.heightInPixels + 60) {
      this.vanish();
      return false;
    }
    const { vx, vy, spit } = behave(this.mind, this.sense(hero), this.settings, dtMs);
    // in the air only a jumper sets its own course
    if (vx !== undefined && (this.body.blocked.down || vy !== undefined)) this.setVelocityX(vx);
    if (vy !== undefined) this.setVelocityY(vy);
    this.setFlipX(this.mind.direction > 0);
    this.setTintFill(0xffffff);
    if (this.mind.mode !== 'windup' || this.mind.ms % 140 > 70) this.clearTint();
    return Boolean(spit);
  }

  sense(hero) {
    const { blocked, center } = this.body;
    return {
      dx: hero.x - this.x,
      dy: hero.body.center.y - center.y,
      grounded: blocked.down,
      blocked: this.mind.direction < 0 ? blocked.left : blocked.right,
      floorAhead: !blocked.down || this.hasFloorAt(this.mind.direction * 14),
      floorAt: (offset) => this.hasFloorAt(offset),
    };
  }

  hasFloorAt(offset) {
    const column = Math.floor((this.body.center.x + offset) / this.map.tileWidth);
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
    this.clearTint();
  }

  // Knocked flying by the shovel.
  kill(direction) {
    this.stopActing();
    this.body.checkCollision.none = true;
    this.body.setAllowGravity(true);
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
