import Phaser from 'phaser';
import { CURE } from '../config.js';
import { sfx } from './Audio.js';
import { burst } from './Effects.js';
import { createMeter, cureLevel, stepMeter, takeVial } from '../entities/meter.js';

// The gravity room: switches flip the hero, vials fill CURE, a full meter opens the exit.
export default class CureRoom {
  constructor(scene, level) {
    this.scene = scene;
    this.vials = level.vials.map(({ x, y }) => scene.add.image(x, y, 'vial'));
    // a switch high in the room hangs from the ceiling
    this.switches = level.switches.map(({ x, y }) => scene.add.image(x, y, 'lever').setFlipY(y < level.height / 2));
    const { x, y } = level.points.exit;
    this.x = x;
    this.gate = scene.add.rectangle(x, y, 28, 64, 0x3a3050).setOrigin(0.5, 1).setStrokeStyle(2, 0x9a8fd0);
    this.restart();
  }

  restart() {
    this.meter = createMeter();
    this.cooldownMs = 0;
    for (const vial of this.vials) vial.setVisible(true);
    this.gate.setFillStyle(0x3a3050);
    this.scene.player.setGravity(1);
  }

  get cured() {
    return this.meter.vials >= this.vials.length;
  }

  get reachedExit() {
    const { player } = this.scene;
    return this.cured && player.gravitySign > 0 && player.grounded && player.x >= this.x - 10;
  }

  step(dtMs) {
    this.stepSwitches(dtMs);
    this.collect();
    if (!this.cured && stepMeter(this.meter, dtMs, CURE)) this.scene.life.die();
  }

  stepSwitches(dtMs) {
    this.cooldownMs = Math.max(0, this.cooldownMs - dtMs);
    const { player } = this.scene;
    const swing = player.strikeZone();
    if (!swing || this.cooldownMs > 0) return;
    const hit = this.switches.some((lever) => Phaser.Geom.Intersects.RectangleToRectangle(swing, lever.getBounds()));
    if (!hit) return;
    this.cooldownMs = CURE.switchCooldownMs;
    player.setGravity(-player.gravitySign);
    sfx('lever');
  }

  collect() {
    const { body } = this.scene.player;
    const hero = new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
    for (const vial of this.vials) {
      if (!vial.visible || !Phaser.Geom.Intersects.RectangleToRectangle(hero, vial.getBounds())) continue;
      vial.setVisible(false);
      burst(this.scene, vial.x, vial.y, 0x4fd6ff, 8);
      sfx('vial');
      takeVial(this.meter, CURE);
      if (this.cured) this.gate.setFillStyle(0x7dff9a);
    }
  }

  status() {
    return null;
  }

  meters() {
    return { disease: this.meter.disease, cure: cureLevel(this.meter, this.vials.length) };
  }
}
