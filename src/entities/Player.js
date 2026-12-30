import Phaser from 'phaser';
import { COMBAT, PHYSICS, PLAYER } from '../config.js';
import { sfx } from '../systems/Audio.js';
import { shake } from '../systems/Effects.js';
import { createAttack, stepAttack } from './attack.js';
import { createJumpState, stepJump } from './jump.js';

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, groundY) {
    super(scene, x, groundY, 'hero', 'lean');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.body.setSize(PLAYER.body.width, PLAYER.body.height);
    this.setGravity(1);
    this.body.setMaxVelocityY(PLAYER.maxFall);
    this.spawn = { x, y: groundY - (PLAYER.feetY - this.height / 2) };
    this.jumpState = createJumpState();
    this.facing = 1;
    this.respawn();
    createAnimations(scene);
  }

  respawn() {
    this.scene.tweens.killTweensOf(this);
    this.setAngle(0).setAlpha(1).clearTint();
    this.setGravity(1);
    this.body.reset(this.spawn.x, this.spawn.y);
    this.jumpState = createJumpState();
    this.attack = createAttack();
    this.hurtMs = 0;
    this.digging = false;
    this.slow = 1;
  }

  // 1 is normal, -1 walks on the ceiling. The art and body mirror together.
  setGravity(sign) {
    const { width, height } = PLAYER.body;
    this.gravitySign = sign;
    this.setFlipY(sign < 0);
    this.body.setGravityY(sign > 0 ? 0 : -2 * PHYSICS.gravity);
    this.body.setOffset((this.width - width) / 2, sign > 0 ? PLAYER.feetY - height : this.height - PLAYER.feetY);
    this.jumpState = createJumpState();
  }

  get grounded() {
    return this.gravitySign > 0 ? this.body.blocked.down : this.body.blocked.up;
  }

  setCheckpoint(x, groundY) {
    this.spawn = { x, y: groundY - (PLAYER.feetY - this.height / 2) };
  }

  // Runs once per physics step.
  step(input, dtSeconds) {
    const onGround = this.grounded;
    if (this.hurtMs > 0) {
      this.knockedBack(input, dtSeconds);
      return;
    }
    const idle = this.attack.phase === 'ready';
    const phase = stepAttack(this.attack, input.takePress('attack'), dtSeconds * 1000 * this.slow, COMBAT.swingMs);
    if (idle && phase !== 'ready') sfx('swing');
    this.digging = onGround && phase === 'ready' && input.held('dig');
    this.run(input, onGround, dtSeconds);
    this.jump(input, onGround, dtSeconds);
    this.animate(onGround, phase);
  }

  knockedBack(input, dt) {
    this.hurtMs -= dt * 1000;
    // presses made while stunned are dropped, so nothing fires afterwards
    input.takePress('jump');
    input.takePress('attack');
    if (this.hurtMs <= 0) this.clearTint();
  }

  hurt(fromDirection) {
    sfx('hurt');
    shake(this.scene, 0.008);
    this.digging = false;
    this.hurtMs = COMBAT.hurtMs;
    this.attack = createAttack();
    // otherwise the ground time from before the hit still allows a mid-air jump
    this.jumpState = createJumpState();
    this.play('hero-air', true);
    this.setTintFill(0xff5566);
    this.setVelocity(fromDirection * COMBAT.knockback.x, -this.gravitySign * COMBAT.knockback.y);
  }

  // No death frames exist in the video, so the hero tips over and fades.
  fallDown() {
    sfx('die');
    shake(this.scene, 0.012, 260);
    this.digging = false;
    this.attack = createAttack();
    this.setTint(0xff5566);
    this.setVelocityX(0);
    this.scene.tweens.add({ targets: this, angle: -this.facing * 90, alpha: 0.2, duration: COMBAT.deathMs * 0.8 });
  }

  // The area the shovel damages right now, or null.
  strikeZone() {
    if (this.attack.phase !== 'strike') return null;
    const { center, top, height } = this.body;
    const left = this.facing > 0 ? center.x : center.x - COMBAT.reach;
    return new Phaser.Geom.Rectangle(left, top, COMBAT.reach, height);
  }

  run(input, onGround, dt) {
    const direction = Number(input.held('right')) - Number(input.held('left'));
    const accel = (onGround ? PLAYER.accel : PLAYER.airAccel) * this.slow;
    // swinging on the ground plants the feet
    const planted = onGround && (this.attack.phase !== 'ready' || this.digging);
    const target = planted ? 0 : direction * PLAYER.runSpeed * this.slow;
    const vx = this.body.velocity.x;
    const next = vx < target ? Math.min(vx + accel * dt, target) : Math.max(vx - accel * dt, target);
    this.setVelocityX(next);
    if (direction && this.attack.phase === 'ready') this.facing = direction;
    this.setFlipX(this.facing < 0);
  }

  jump(input, onGround, dt) {
    const state = {
      onGround,
      pressed: input.takePress('jump'),
      held: input.held('jump'),
      vy: this.body.velocity.y * this.gravitySign,
    };
    const { jump, cut } = stepJump(this.jumpState, state, dt * 1000, PLAYER);
    if (jump) {
      this.setVelocityY(-this.gravitySign * PLAYER.jumpVelocity);
      sfx('jump');
    }
    if (cut) this.setVelocityY(this.body.velocity.y * PLAYER.jumpCut);
  }

  pushingWall() {
    const { blocked } = this.body;
    return this.facing > 0 ? blocked.right : blocked.left;
  }

  animate(onGround, phase) {
    if (phase === 'windup') this.play('hero-windup', true);
    else if (phase !== 'ready') this.play('hero-strike', true);
    else if (!onGround) this.play('hero-air', true);
    else if (this.digging) this.play('hero-dig', true);
    else if (Math.abs(this.body.velocity.x) > 10 && !this.pushingWall()) this.play('hero-run', true);
    else this.play('hero-idle', true);
  }
}

// The video has no jump frames, so a walking frame stands in while airborne.
function createAnimations(scene) {
  if (scene.anims.exists('hero-idle')) return;
  const frames = (...names) => names.map((frame) => ({ key: 'hero', frame }));
  scene.anims.create({ key: 'hero-idle', frames: frames('lean') });
  scene.anims.create({ key: 'hero-run', frames: frames('walk1', 'walk2', 'walk3', 'walk2'), frameRate: 9, repeat: -1 });
  scene.anims.create({ key: 'hero-air', frames: frames('walk1') });
  scene.anims.create({ key: 'hero-windup', frames: frames('raise') });
  scene.anims.create({ key: 'hero-strike', frames: frames('dig') });
  scene.anims.create({ key: 'hero-dig', frames: frames('raise', 'dig'), frameRate: 6, repeat: -1 });
}
