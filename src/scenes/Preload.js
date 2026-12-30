import Phaser from 'phaser';
import { VIEW } from '../config.js';

export default class Preload extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  preload() {
    this.drawProgressBar();
    for (const { key, image, data } of this.cache.json.get('manifest').atlases) {
      this.load.atlas(key, image, data);
    }
  }

  create() {
    this.scene.start('Game');
  }

  drawProgressBar() {
    const x = VIEW.width / 2 - 100;
    const y = VIEW.height / 2 - 6;
    this.add.rectangle(x, y, 200, 12).setOrigin(0).setStrokeStyle(1, 0x9a8fd0);
    const fill = this.add.rectangle(x + 2, y + 2, 0, 8, 0x9a8fd0).setOrigin(0);
    this.load.on('progress', (value) => fill.setSize(196 * value, 8));
  }
}
