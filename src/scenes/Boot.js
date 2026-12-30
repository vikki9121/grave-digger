import Phaser from 'phaser';

export default class Boot extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    this.load.json('manifest', 'assets/assets.json');
  }

  create() {
    this.scene.start('Preload');
  }
}
