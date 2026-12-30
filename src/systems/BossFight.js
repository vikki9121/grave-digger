import Phaser from 'phaser';
import { BOSS, VIEW } from '../config.js';
import Boss from '../entities/Boss.js';
import { sfx } from './Audio.js';
import { burst, hitStop, shake } from './Effects.js';
import { addKill, POINTS } from './Score.js';
import { FONT } from './PixelFont.js';

// The arena at the end of a level: locks the hero in, runs the reaper, opens the exit.
export default class BossFight {
  constructor(scene, level) {
    this.scene = scene;
    this.state = 'waiting'; // waiting -> fighting -> won
    const { arena, exit } = level.points;
    this.arena = new Phaser.Geom.Rectangle(arena.x, 0, VIEW.width, level.height);
    this.groundY = arena.y;
    this.exit = exit;
    this.gate = scene.add.rectangle(exit.x, exit.y, 28, 64, 0x3a3050).setOrigin(0.5, 1).setStrokeStyle(2, 0x9a8fd0);
    this.shade = scene.add.rectangle(0, 0, VIEW.width, VIEW.height, 0x6a3fb0, 0.25).setOrigin(0).setScrollFactor(0).setDepth(15).setVisible(false);
  }

  get reachedExit() {
    return this.state === 'won' && this.scene.player.x >= this.exit.x - 10;
  }

  step(dtMs) {
    const { player } = this.scene;
    if (this.state === 'waiting' && player.x > this.arena.x + BOSS.triggerDepth) this.begin();
    if (this.state !== 'fighting') return;
    this.boss.step(dtMs, player, this.arena);
    this.slowHero(this.boss.glass.phase === 'active');
    this.resolve();
  }

  begin() {
    this.state = 'fighting';
    this.boss = new Boss(this.scene, this.arena.right - 90, this.groundY);
    this.lockArena();
    this.scene.player.setCheckpoint(this.arena.x + 60, this.groundY);
    // the level's own checkpoint must not take the spawn point back
    this.scene.checkpointReached = true;
    this.scene.narrator.play('boss', { blocking: true });
  }

  lockArena() {
    const { scene, arena } = this;
    const camera = scene.cameras.main;
    camera.stopFollow();
    scene.tweens.add({ targets: camera, scrollX: arena.x, duration: 500, onComplete: () => camera.setBounds(arena.x, camera.scrollY, arena.width, VIEW.height) });
    const wall = scene.add.rectangle(arena.x - 8, 0, 16, arena.height * 2).setVisible(false);
    scene.physics.add.existing(wall, true);
    scene.physics.add.collider(scene.player, wall);
    this.clearArena(wall);
    scene.hint?.setVisible(false); // the boss bar takes its place
  }

  // It's a duel: blobs already inside leave, and the wall keeps the others out.
  clearArena(wall) {
    for (const enemy of this.scene.enemies.filter((blob) => blob.alive)) {
      if (enemy.x > wall.x - 24) enemy.vanish();
      else this.scene.physics.add.collider(enemy, wall);
    }
  }

  slowHero(slowed) {
    this.scene.player.slow = slowed ? BOSS.heroSlow : 1;
    this.shade.setVisible(slowed);
  }

  resolve() {
    const { scene, boss } = this;
    const { player } = scene;
    const bounds = new Phaser.Geom.Rectangle(boss.body.x, boss.body.y, boss.body.width, boss.body.height);
    const swing = player.strikeZone();
    if (swing && boss.safeMs <= 0 && Phaser.Geom.Intersects.RectangleToRectangle(swing, bounds)) {
      if (boss.vulnerable) {
        this.strike();
        return;
      }
      this.clink(); // the shield gives no protection from its touch
    }
    const body = new Phaser.Geom.Rectangle(player.body.x, player.body.y, player.body.width, player.body.height);
    if (boss.safeMs <= 0 && Phaser.Geom.Intersects.RectangleToRectangle(body, bounds)) {
      scene.life.hit(Math.sign(player.x - boss.x) || -player.facing);
    }
  }

  strike() {
    const { boss, scene } = this;
    shake(scene, 0.006);
    hitStop(scene, 90);
    burst(scene, boss.x, boss.y, 0x8a63d2, 12);
    sfx('bosshit');
    if (boss.takeHit(scene.player.facing)) this.win();
  }

  clink() {
    if (this.boss.clinkMs > 0) return;
    this.boss.clinkMs = BOSS.safeMs;
    this.say('SHIELDED');
    sfx('clink');
  }

  win() {
    this.state = 'won';
    sfx('win');
    this.slowHero(false);
    this.boss.die();
    addKill(this.scene.score);
    this.scene.score.points += POINTS.boss - POINTS.kill;
    this.gate.setFillStyle(0x7dff9a);
    this.scene.narrator.hush();
    this.scene.narrator.play('boss-down');
  }

  // After the hero loses a life mid-fight, the fight starts over.
  restart() {
    if (this.state !== 'fighting') return;
    this.slowHero(false);
    this.boss.reset();
  }

  status() {
    if (this.state !== 'fighting') return null;
    return { hp: this.boss.hp, max: BOSS.hp, vulnerable: this.boss.vulnerable };
  }

  say(text) {
    const note = this.scene.add.bitmapText(this.boss.x, this.boss.body.top - 10, FONT, text, 8).setOrigin(0.5).setDepth(21);
    this.scene.tweens.add({ targets: note, y: note.y - 16, alpha: 0, duration: 700, onComplete: () => note.destroy() });
  }
}
