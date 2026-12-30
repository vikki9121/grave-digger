import Phaser from 'phaser';
import { VIEW } from '../config.js';
import Input from '../systems/Input.js';
import { FONT } from '../systems/PixelFont.js';

// a button mashed during play must not skip the screen unread
const READY_AFTER_MS = 600;

// Shared layout for the screens between runs: title, result rows, then jump to continue.
export default class EndScreen extends Phaser.Scene {
  showScreen(world, title, rows, prompt) {
    this.next = ['Game', { world, retry: true }];
    // counted in update(): the scene clock is stale until the first frame
    this.waitedMs = 0;
    this.tapped = false;
    this.controls = new Input(this);
    this.line(title, 80, 24, 0xf6d76a);
    rows.forEach((row, i) => this.line(row, 140 + i * 26, 16, 0xf2eeff));
    this.line(prompt, 280, 16, 0x9a8fd0);
    this.line('MAIN MENU - ESC', 326, 16, 0x9a8fd0).setInteractive().on('pointerdown', () => { this.toMenu = true; });
    this.toMenu = false;
    this.input.on('pointerdown', () => { this.tapped = true; });
  }

  update(time, delta) {
    this.waitedMs += delta;
    const pressed = this.controls.takePress('jump') || this.tapped;
    const back = this.controls.takePress('back') || this.toMenu;
    this.tapped = this.toMenu = false;
    if (this.waitedMs < READY_AFTER_MS) return;
    if (back) this.scene.start('Menu', { page: 'title' });
    else if (pressed) this.scene.start(...this.next);
  }

  line(text, y, size, tint) {
    return this.add.bitmapText(VIEW.width / 2, y, FONT, text, size).setOrigin(0.5).setTint(tint);
  }
}
