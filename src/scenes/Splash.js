import Phaser from 'phaser';
import { VIEW } from '../config.js';
import Input from '../systems/Input.js';
import { FONT } from '../systems/PixelFont.js';

// Shown once per visit. Waiting for a press also lets sound start.
export default class Splash extends Phaser.Scene {
  constructor() {
    super('Splash');
  }

  create() {
    this.line('PLEASE WEAR HEADPHONES', 150, 24, 0xf6d76a);
    this.line('PRESS ANY KEY OR TAP', 220, 16, 0x9a8fd0);
    this.controls = new Input(this);
    this.done = false;
    const go = () => { this.done = true; };
    this.input.once('pointerdown', go);
    this.input.keyboard.once('keydown', go);
  }

  update() {
    if (this.done || this.controls.takePress('confirm')) this.scene.start('Menu', { page: 'title' });
  }

  line(text, y, size, tint) {
    this.add.bitmapText(VIEW.width / 2, y, FONT, text, size).setOrigin(0.5).setTint(tint);
  }
}
