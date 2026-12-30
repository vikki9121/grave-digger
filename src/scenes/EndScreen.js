import Phaser from 'phaser';
import { VIEW } from '../config.js';
import Input from '../systems/Input.js';
import { FONT } from '../systems/PixelFont.js';

// a button mashed during play must not skip the screen unread
const READY_AFTER_MS = 600;

// Shared layout for the screens between runs: title, result rows, then jump to continue.
export default class EndScreen extends Phaser.Scene {
  showScreen(world, title, rows, prompt) {
    this.world = world;
    // counted in update(): the scene clock is stale until the first frame
    this.waitedMs = 0;
    this.controls = new Input(this);
    this.line(title, 90, 24, 0xf6d76a);
    rows.forEach((row, i) => this.line(row, 150 + i * 26, 16, 0xf2eeff));
    this.line(prompt, 300, 16, 0x9a8fd0);
  }

  update(time, delta) {
    this.waitedMs += delta;
    const pressed = this.controls.takePress('jump');
    if (pressed && this.waitedMs >= READY_AFTER_MS) this.scene.start('Game', { world: this.world, retry: true });
  }

  line(text, y, size, tint) {
    this.add.bitmapText(VIEW.width / 2, y, FONT, text, size).setOrigin(0.5).setTint(tint);
  }
}
