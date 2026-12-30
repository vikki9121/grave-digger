import Phaser from 'phaser';
import { VIEW } from '../config.js';
import level from '../data/graybox.js';
import Player from '../entities/Player.js';
import { followPlayer, updateLookAhead } from '../systems/Camera.js';
import Debug from '../systems/Debug.js';
import Input from '../systems/Input.js';

const FALL_LIMIT = VIEW.height + 100;
const LEDGE_HEIGHT = 16;

export default class Game extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    this.drawBackdrop();
    const solids = this.createSolids();
    this.controls = new Input(this);
    this.player = new Player(this, level.start.x, level.start.groundY);
    this.physics.world.setBounds(0, 0, level.width, FALL_LIMIT + 200);
    this.physics.add.collider(this.player, solids);
    followPlayer(this.cameras.main, this.player, level.width);
    this.debug = new Debug(this);
    this.addHint();

    const step = (dt) => this.fixedStep(dt);
    this.physics.world.on('worldstep', step);
    this.events.once('shutdown', () => this.physics.world.off('worldstep', step));
  }

  update() {
    updateLookAhead(this.cameras.main, this.player.facing);
    this.debug.update(this.player);
  }

  fixedStep(dt) {
    this.player.step(this.controls, dt);
    if (this.player.y > FALL_LIMIT) this.player.respawn();
  }

  createSolids() {
    return level.solids.map(([x, y, width, height]) => {
      const block = this.add.rectangle(x, y, width, height, 0x6b6880).setOrigin(0);
      block.setStrokeStyle(1, 0x9c99b5);
      this.physics.add.existing(block, true);
      // Thin ledges are one-way: walk under or jump up through them, land on top.
      if (height <= LEDGE_HEIGHT) Object.assign(block.body.checkCollision, { down: false, left: false, right: false });
      return block;
    });
  }

  // Flat shapes that scroll slowly, to judge camera movement.
  drawBackdrop() {
    this.add.circle(480, 80, 32, 0x8d89a8).setScrollFactor(0.05);
    for (let x = 0; x < level.width; x += 160) {
      const height = 80 + ((x / 160) % 3) * 36;
      this.add.rectangle(x, VIEW.height, 88, height, 0x2b2845).setOrigin(0, 1).setScrollFactor(0.4);
    }
  }

  addHint() {
    this.add
      .text(VIEW.width / 2, 20, 'MOVE: arrows / A D    JUMP: Z / Space    DEBUG: `', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#cfc9f0',
      })
      .setOrigin(0.5)
      .setScrollFactor(0);
  }
}
