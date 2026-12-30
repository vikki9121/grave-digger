import Phaser from 'phaser';
import { BOSS } from '../config.js';
import { createHourglass, isVulnerable, stepHourglass } from './hourglass.js';

// The hooded reaper: floats after the hero. It can't be buried.
export default class Boss extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, groundY) {
    super(scene, x, groundY - 40, 'reaper', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.home = { x, y: groundY - 40 };
    this.body.setAllowGravity(false);
    this.body.setSize(28, 52).setOffset(10, 8);
    this.reset();
  }

  reset() {
    this.body.reset(this.home.x, this.home.y);
    this.hp = BOSS.hp;
    this.glass = createHourglass();
    this.safeMs = 0;
    this.clinkMs = 0;
    this.setAlpha(1).clearTint().setFrame(0);
  }

  get vulnerable() {
    return isVulnerable(this.glass);
  }

  step(dtMs, hero, arena) {
    this.safeMs = Math.max(0, this.safeMs - dtMs);
    this.clinkMs = Math.max(0, this.clinkMs - dtMs);
    // before anything else, so a knockback can't carry it out of the arena
    this.x = Phaser.Math.Clamp(this.x, arena.left + 24, arena.right - 24);
    const phase = stepHourglass(this.glass, dtMs, BOSS.cycleMs);
    this.setFrame(phase === 'active' ? 1 : 0);
    // flickers as a warning that the hourglass is about to turn
    if (phase === 'warning' && this.glass.ms % 160 < 80) this.setTint(0xf6d76a);
    else this.clearTint();
    if (this.safeMs > 0) return; // still reeling from a hit
    const speed = phase === 'active' ? BOSS.fastSpeed : BOSS.speed;
    const towards = Math.sign(hero.x - this.x);
    const bob = Math.sin(this.scene.time.now / 300) * 20;
    this.setVelocity(towards * speed, (hero.body.center.y + bob - this.body.center.y) * 1.5);
    this.setFlipX(towards > 0);
  }

  // Returns true when this hit finishes the reaper.
  takeHit(direction) {
    this.hp -= 1;
    this.safeMs = BOSS.safeMs;
    this.setTint(0xff5566);
    this.setVelocity(direction * BOSS.knockback, -60);
    return this.hp <= 0;
  }

  die() {
    this.body.enable = false;
    this.scene.tweens.add({ targets: this, alpha: 0, y: this.y - 60, angle: 25, duration: 900 });
  }
}
