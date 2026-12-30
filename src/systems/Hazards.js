import Phaser from 'phaser';
import { HAZARDS, PHYSICS } from '../config.js';
import { sfx } from './Audio.js';

// Things flying at the hero: green blob spit, and pots thrown from windows.
export default class Hazards {
  constructor(scene, level) {
    this.scene = scene;
    this.level = level;
    this.shots = [];
    this.throwers = level.throwers.map(({ x, y }) => ({ x, y, ms: 0, window: scene.add.image(x, y, 'window').setDepth(-1.5) }));
  }

  spit(from, hero) {
    const angle = Phaser.Math.Angle.Between(from.x, from.y, hero.body.center.x, hero.body.center.y);
    const { spitSpeed } = HAZARDS;
    this.add('spit', from.x, from.y - 4, Math.cos(angle) * spitSpeed, Math.sin(angle) * spitSpeed, false);
  }

  // An arc that lands where the hero stands now.
  lob(from, hero) {
    const seconds = HAZARDS.lobSeconds;
    const vx = (hero.body.center.x - from.x) / seconds;
    const vy = (hero.body.center.y - from.y - 0.5 * PHYSICS.gravity * seconds ** 2) / seconds;
    this.add('pot', from.x, from.y, vx, vy, true);
  }

  add(texture, x, y, vx, vy, falls) {
    sfx('spit');
    const shot = this.scene.physics.add.image(x, y, texture);
    shot.body.setAllowGravity(falls);
    shot.setVelocity(vx, vy);
    this.shots.push({ shot, ms: 0 });
  }

  step(dtMs, player, onHit) {
    this.stepThrowers(dtMs, player);
    const swing = player.strikeZone();
    const body = new Phaser.Geom.Rectangle(player.body.x, player.body.y, player.body.width, player.body.height);
    this.shots = this.shots.filter((item) => {
      item.ms += dtMs;
      const { shot } = item;
      const bounds = shot.getBounds();
      const batted = swing && Phaser.Geom.Intersects.RectangleToRectangle(swing, bounds);
      const struck = !batted && Phaser.Geom.Intersects.RectangleToRectangle(body, bounds);
      if (struck) onHit(Math.sign(shot.body.velocity.x) || 1);
      const landed = this.level.map.getTileAtWorldXY(shot.x, shot.y, false, this.scene.cameras.main, 'terrain');
      if (!batted && !struck && !landed && item.ms < HAZARDS.lifeMs) return true;
      shot.destroy();
      return false;
    });
  }

  stepThrowers(dtMs, player) {
    for (const thrower of this.throwers) {
      thrower.ms += dtMs;
      if (thrower.ms < HAZARDS.throwEveryMs || Math.abs(player.x - thrower.x) > HAZARDS.throwRange) continue;
      thrower.ms = 0;
      this.lob(thrower, player);
    }
  }

  clear() {
    for (const { shot } of this.shots) shot.destroy();
    this.shots = [];
    for (const thrower of this.throwers) thrower.ms = 0;
  }
}
