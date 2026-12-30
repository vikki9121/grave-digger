import Phaser from 'phaser';
import { VIEW } from '../config.js';
import { padNumber } from '../systems/Score.js';
import { FONT } from '../systems/PixelFont.js';
import DialogueBox from '../systems/DialogueBox.js';

const BAR = 22;

// Top bar. It only reads the values the Game scene puts in the registry.
export default class UI extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  create() {
    this.dialogueBox = new DialogueBox(this);
    this.add.rectangle(0, 0, VIEW.width, BAR, 0x0b0816, 0.7).setOrigin(0);
    this.add.image(8, 4, 'heart').setOrigin(0);
    this.lives = this.label(28, 0xffffff);
    this.pips = [0, 1, 2].map((i) => this.add.rectangle(8 + i * 14, 24, 11, 5, 0xe8364f).setOrigin(0).setStrokeStyle(1, 0x0b0816));
    this.kills = this.label(70, 0xffffff);
    this.world = this.label(VIEW.width / 2, 0xf6d76a).setOrigin(0.5, 0);
    this.time = this.label(VIEW.width - 8, 0xffffff).setOrigin(1, 0);
  }

  update() {
    const hud = this.registry.get('hud');
    if (!hud) return;
    this.dialogueBox.show(this.registry.get('dialogue'));
    this.lives.setText(`X${hud.lives}`);
    this.pips.forEach((pip, i) => pip.setFillStyle(i < hud.hits ? 0xe8364f : 0x3a3050));
    this.kills.setText(`KILLS ${padNumber(hud.kills)}`);
    this.world.setText(`WORLD ${hud.world}`);
    this.time.setText(`TIME ${padNumber(hud.time)}`);
  }

  label(x, tint) {
    return this.add.bitmapText(x, 4, FONT, '', 16).setTint(tint);
  }
}
