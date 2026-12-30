import Phaser from 'phaser';
import { PLAYER, VIEW } from '../config.js';
import levels from '../data/levels.json';
import Player from '../entities/Player.js';
import { followPlayer, updateLookAhead } from '../systems/Camera.js';
import { resolveCombat, spawnEnemies } from '../systems/Combat.js';
import Debug from '../systems/Debug.js';
import Digging from '../systems/Digging.js';
import { graveAt } from '../entities/graves.js';
import { createHealth, tickHealth } from '../systems/Health.js';
import { sfx } from '../systems/Audio.js';
import { showTouch } from '../systems/DomControls.js';
import { stepHitStop } from '../systems/Effects.js';
import AutoScroll from '../systems/AutoScroll.js';
import BossFight from '../systems/BossFight.js';
import CureRoom from '../systems/CureRoom.js';
import Doors from '../systems/Doors.js';
import ExitGate from '../systems/ExitGate.js';
import Ghost from '../systems/Ghost.js';
import Hazards from '../systems/Hazards.js';
import Wave from '../systems/Wave.js';
import Input from '../systems/Input.js';
import { loadLevel } from '../systems/Level.js';
import Life from '../systems/Life.js';
import Narrator from '../systems/Narrator.js';
import { createParallax } from '../systems/Parallax.js';
import { FONT } from '../systems/PixelFont.js';
import { createScore, levelResult } from '../systems/Score.js';
import { createTimer, displayTime, tickTimer } from '../systems/Timer.js';

export default class Game extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create(data) {
    this.ended = false;
    this.hitStopMs = 0;
    this.world = data.world ?? '1-1';
    const settings = levels[this.world];
    this.scroll = createParallax(this, settings.theme);
    this.level = loadLevel(this, settings.map);
    this.timer = createTimer(settings.time);
    this.score = createScore();
    this.health = createHealth(PLAYER);
    this.createPlayer();
    followPlayer(this.cameras.main, this.player, this.level);
    this.digging = new Digging(this, this.level);
    this.enemies = spawnEnemies(this, this.level, (column, row) => row === this.digging.row && Boolean(graveAt(this.digging.graves, column)));
    this.life = new Life(this.player, this.health, {
      onRespawn: () => {
        this.timer = createTimer(this.timer.total);
        this.controls.clear();
        this.narrator.hush();
        this.goal.restart();
        this.wave.reset();
        this.hazards.clear();
        this.autoScroll?.rewind();
      },
      onGameOver: () => this.finish('GameOver'),
    });
    this.createCheckpoint();
    this.wave = new Wave(this, this.level);
    this.goal = this.createGoal();
    this.doors = new Doors(this, this.level);
    this.hazards = new Hazards(this, this.level);
    this.ghost = this.level.hidden ? new Ghost(this, this.level) : null;
    this.autoScroll = settings.autoScroll ? new AutoScroll(this, settings.autoScroll, this.level.width) : null;
    this.registry.set('boss', null);
    this.registry.set('meters', null);
    this.debug = new Debug(this, this.level.terrain);
    this.addHint();
    if (this.goal.meters) this.hint?.setVisible(false); // the meters take its place
    this.publishHud();
    this.scene.launch('UI');
    this.narrator = new Narrator(this);
    // a retry goes straight back into the action
    if (!data.retry) this.narrator.play(`intro-${this.world}`, { blocking: true });
    this.narrator.publish();

    const step = (dt) => this.fixedStep(dt);
    // keep a reference: the physics plugin drops its world before 'shutdown' reaches us
    const { world } = this.physics;
    world.on('worldstep', step);
    this.events.once('shutdown', () => world.off('worldstep', step));
    this.watchPause();
  }

  watchPause() {
    const hidden = () => this.pause();
    // keys let go while paused never reported it
    const resumed = () => {
      this.input.keyboard.resetKeys();
      this.controls.clear();
      showTouch(true);
    };
    this.game.events.on('hidden', hidden);
    this.events.on('resume', resumed);
    this.events.once('shutdown', () => {
      this.game.events.off('hidden', hidden);
      this.events.off('resume', resumed);
      showTouch(false);
    });
    showTouch(true);
  }

  pause() {
    if (this.ended || !this.scene.isActive()) return;
    showTouch(false);
    this.scene.launch('Pause', { world: this.world });
    this.scene.pause();
  }

  // How the level is won: a boss, the cure puzzle, or just reaching the gate.
  createGoal() {
    if (this.level.points.arena) return new BossFight(this, this.level);
    if (this.level.vials.length) return new CureRoom(this, this.level);
    return new ExitGate(this, this.level);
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

  update(time, delta) {
    stepHitStop(this, delta);
    if (this.controls.takePress('pause')) this.pause();
    updateLookAhead(this.cameras.main, this.player.facing);
    this.scroll(this.cameras.main.scrollX);
    this.debug.update(this.player);
    this.publishHud();
    this.registry.set('boss', this.goal.status());
    this.registry.set('meters', this.goal.meters?.() ?? null);
  }

  fixedStep(dt) {
    const ms = dt * 1000;
    if (this.ended) return;
    this.narrator.step(this.controls, ms);
    if (this.narrator.blocking) {
      // story scenes freeze the level: no movement, no damage, no clock
      this.freeze();
      return;
    }
    if (this.life.dead) {
      this.digging.cancel();
      for (const enemy of this.enemies) if (enemy.alive) enemy.setVelocityX(0);
      this.hazards.clear();
      this.life.step(ms);
      return;
    }
    for (const enemy of this.enemies) if (enemy.step(ms, this.player)) this.hazards.spit(enemy, this.player);
    tickHealth(this.health, ms);
    this.player.step(this.controls, dt);
    this.blink();
    const alive = this.enemies.filter((enemy) => enemy.alive);
    this.digging.step(this.player, this.controls.held('dig'), ms, [this.player, ...alive]);
    resolveCombat({
      player: this.player,
      enemies: this.enemies,
      score: this.score,
      digging: this.digging,
      onHit: (from) => this.life.hit(from),
    });
    this.doors.step(this.player);
    this.goal.step(ms);
    this.wave.step(ms, this.player);
    this.hazards.step(ms, this.player, (from) => this.life.hit(from));
    this.ghost?.step(dt, this.player);
    this.autoScroll?.step(dt, this.player, () => this.life.die());
    this.reachCheckpoint();
    this.narrator.watch(this);
    const fell = this.player.y > this.level.height + VIEW.height / 4;
    if (this.goal.reachedExit) this.finish('LevelComplete');
    else if (tickTimer(this.timer, dt) || fell) this.life.die();
  }

  // Nothing steers the actors during a story scene, so they must not coast on.
  freeze() {
    this.player.setVelocityX(0);
    for (const enemy of this.enemies) if (enemy.alive) enemy.setVelocityX(0);
    this.goal.boss?.setVelocity(0, 0);
    this.hazards.clear();
  }

  // Flickers while the hero cannot be hurt.
  blink() {
    if (!this.life.dead) this.player.setAlpha(this.health.safeMs % 160 > 80 ? 0.4 : 1);
  }

  createCheckpoint() {
    this.checkpointReached = false;
    if (!this.level.points.checkpoint) return; // one-room levels have none
    const { x, y } = this.level.points.checkpoint;
    this.add.rectangle(x, y, 4, 40, 0x6b6880).setOrigin(0.5, 1);
    this.flag = this.add.rectangle(x + 2, y - 40, 16, 12, 0x6b6880).setOrigin(0, 0);
  }

  reachCheckpoint() {
    const { checkpoint } = this.level.points;
    if (!checkpoint || this.checkpointReached || this.player.x < checkpoint.x) return;
    const { x, y } = checkpoint;
    this.checkpointReached = true;
    sfx('checkpoint');
    this.flag.setFillStyle(0x7dff9a);
    this.player.setCheckpoint(x, y);
    this.narrator.once('checkpoint');
  }

  // Leaves the level for an end screen, on the next frame so this step can finish.
  finish(screen) {
    this.ended = true;
    const result = levelResult(this.score, this.timer.left);
    this.time.delayedCall(0, () => {
      this.scene.stop('UI');
      this.scene.start(screen, { world: this.world, ...result });
    });
  }

  publishHud() {
    this.registry.set('hud', {
      lives: this.health.lives,
      hits: this.health.hits,
      kills: this.score.kills,
      world: this.world,
      time: displayTime(this.timer),
    });
  }

  addHint() {
    this.hint = null;
    // too small to read on a shrunken screen, and phones have no keyboard anyway
    if (this.scale.zoom < 1) return;
    this.hint = this.add
      .bitmapText(VIEW.width / 2, VIEW.height - 20, FONT, 'MOVE: A D  JUMP: Z  SHOVEL: X  DIG: HOLD C  PAUSE: ESC', 8)
      .setOrigin(0.5, 0)
      .setTint(0xcfc9f0)
      .setScrollFactor(0)
      .setDepth(20);
  }
}
