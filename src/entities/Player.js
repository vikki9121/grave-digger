import Phaser from 'phaser';
import { PLAYER } from '../config.js';
import { createJumpState, stepJump } from './jump.js';

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, groundY) {
    super(scene, x, groundY, 'hero', 'lean');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    const { width, height } = PLAYER.body;
    this.body.setSize(width, height);
    this.body.setOffset((this.width - width) / 2, PLAYER.feetY - height);
    this.body.setMaxVelocityY(PLAYER.maxFall);
    this.spawn = { x, y: groundY - (PLAYER.feetY - this.height / 2) };
    this.jumpState = createJumpState();
    this.facing = 1;
    this.respawn();
    createAnimations(scene);
  }

  respawn() {
    this.body.reset(this.spawn.x, this.spawn.y);
    this.jumpState = createJumpState();
  }

  // Runs once per physics step.
  step(input, dtSeconds) {
    const onGround = this.body.blocked.down;
    this.run(input, onGround, dtSeconds);
    this.jump(input, onGround, dtSeconds);
    this.animate(onGround);
  }

  run(input, onGround, dt) {
    const direction = Number(input.held('right')) - Number(input.held('left'));
    const accel = onGround ? PLAYER.accel : PLAYER.airAccel;
    const target = direction * PLAYER.runSpeed;
    const vx = this.body.velocity.x;
    const next = vx < target ? Math.min(vx + accel * dt, target) : Math.max(vx - accel * dt, target);
    this.setVelocityX(next);
    if (direction) this.facing = direction;
    this.setFlipX(this.facing < 0);
  }

  jump(input, onGround, dt) {
    const state = {
      onGround,
      pressed: input.takePress('jump'),
      held: input.held('jump'),
      vy: this.body.velocity.y,
    };
    const { jump, cut } = stepJump(this.jumpState, state, dt * 1000, PLAYER);
    if (jump) this.setVelocityY(-PLAYER.jumpVelocity);
    if (cut) this.setVelocityY(this.body.velocity.y * PLAYER.jumpCut);
  }

  pushingWall() {
    const { blocked } = this.body;
    return this.facing > 0 ? blocked.right : blocked.left;
  }

  animate(onGround) {
    if (!onGround) this.play('hero-air', true);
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
}
