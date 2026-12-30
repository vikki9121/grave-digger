import Phaser from 'phaser';
import { VIEW } from '../config.js';
import { registerPixelFont } from '../systems/PixelFont.js';

export default class Preload extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  preload() {
    this.drawProgressBar();
    const { atlases, spritesheets, images, tilemaps, json } = this.cache.json.get('manifest');
    for (const { key, image, data } of atlases) this.load.atlas(key, image, data);
    for (const { key, url, width, height } of spritesheets) {
      this.load.spritesheet(key, url, { frameWidth: width, frameHeight: height });
    }
    for (const { key, url } of images) this.load.image(key, url);
    for (const { key, url } of tilemaps) this.load.tilemapTiledJSON(key, url);
    for (const { key, url } of json) this.load.json(key, url);
  }

  create() {
    registerPixelFont(this);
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
