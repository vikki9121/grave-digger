import Phaser from 'phaser';
import { VIEW } from '../config.js';
import levels from '../data/levels.json';
import { startMusic } from '../systems/Music.js';
import { registerPixelFont } from '../systems/PixelFont.js';

export default class Preload extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  preload() {
    this.drawProgressBar();
    const { atlases, spritesheets, images, tilemaps, json, music } = this.cache.json.get('manifest');
    if (music) this.load.audio('music', music.url);
    for (const { key, image, data } of atlases) this.load.atlas(key, image, data);
    for (const { key, url, width, height } of spritesheets) {
      this.load.spritesheet(key, url, { frameWidth: width, frameHeight: height });
    }
    for (const { key, url } of images) this.load.image(key, url);
    for (const { key, url } of tilemaps) this.load.tilemapTiledJSON(key, url);
    for (const { key, url } of json) this.load.json(key, url);
  }

  async create() {
    registerPixelFont(this);
    startMusic(this.game);
    await this.loadWebFonts();
    // while developing, ?level=1-2 jumps straight to a level
    const level = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('level') : null;
    if (levels[level]) this.scene.start('Game', { world: level });
    else this.scene.start('Splash');
  }

  // Canvas text can't wait for a font by itself, so load them before the first scene.
  async loadWebFonts() {
    const { fonts = [] } = this.cache.json.get('manifest');
    await Promise.all(
      fonts.map(async ({ family, url }) => {
        try {
          document.fonts.add(await new FontFace(family, `url(${url})`).load());
        } catch {
          console.warn(`Font ${family} did not load; using the system font`);
        }
      }),
    );
  }

  drawProgressBar() {
    const x = VIEW.width / 2 - 100;
    const y = VIEW.height / 2 - 6;
    this.add.rectangle(x, y, 200, 12).setOrigin(0).setStrokeStyle(1, 0x9a8fd0);
    const fill = this.add.rectangle(x + 2, y + 2, 0, 8, 0x9a8fd0).setOrigin(0);
    this.load.on('progress', (value) => fill.setSize(196 * value, 8));
  }
}
