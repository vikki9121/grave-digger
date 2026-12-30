import Phaser from 'phaser';
import { PLAYER, VIEW } from '../config.js';
import levels from '../data/levels.json';
import Player from '../entities/Player.js';
import { followPlayer, updateLookAhead } from '../systems/Camera.js';
import Debug from '../systems/Debug.js';
import Input from '../systems/Input.js';
import { loadLevel } from '../systems/Level.js';
import { createParallax } from '../systems/Parallax.js';
import { FONT } from '../systems/PixelFont.js';
import { createScore } from '../systems/Score.js';
import { createTimer, displayTime, tickTimer } from '../systems/Timer.js';

export default class Game extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create(data) {
    this.world = data.world ?? '1-1';
    const settings = levels[this.world];
    this.scroll = createParallax(this);
    this.level = loadLevel(this, settings.map);
    this.timer = createTimer(settings.time);
    this.score = createScore();
    this.lives = PLAYER.lives;
    this.createPlayer();
    followPlayer(this.cameras.main, this.player, this.level);
    this.debug = new Debug(this, this.level.terrain);
    this.addHint();
    this.publishHud();
    this.scene.launch('UI');

    const step = (dt) => this.fixedStep(dt);
    this.physics.world.on('worldstep', step);
    this.events.once('shutdown', () => this.physics.world.off('worldstep', step));
  }

  createPlayer() {
    const { points, terrain, width, height } = this.level;
    this.controls = new Input(this);
    this.player = new Player(this, points.start.x, points.start.y);
    // open top and bottom: the hero may jump above the view and fall into gaps
    this.physics.world.setBounds(0, 0, width, height, true, true, false, false);
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, terrain);
  }

  update() {
    updateLookAhead(this.cameras.main, this.player.facing);
    this.scroll(this.cameras.main.scrollX);
    this.debug.update(this.player);
    this.publishHud();
  }

  fixedStep(dt) {
    this.player.step(this.controls, dt);
    // Lives and death arrive with combat in the next milestone.
    if (tickTimer(this.timer, dt)) this.restartRun();
    if (this.player.y > this.level.height + VIEW.height / 4) this.player.respawn();
  }

  restartRun() {
    this.timer = createTimer(this.timer.total);
    this.player.respawn();
  }

  publishHud() {
    this.registry.set('hud', {
      lives: this.lives,
      kills: this.score.kills,
      world: this.world,
      time: displayTime(this.timer),
    });
  }

  addHint() {
    // too small to read on a shrunken screen, and phones have no keyboard anyway
    if (this.scale.zoom < 1) return;
    this.add
      .bitmapText(VIEW.width / 2, VIEW.height - 20, FONT, 'MOVE: A D / ARROWS   JUMP: Z / SPACE', 8)
      .setOrigin(0.5, 0)
      .setTint(0xcfc9f0)
      .setScrollFactor(0)
      .setDepth(20);
  }
}
