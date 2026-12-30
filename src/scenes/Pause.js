import Phaser from 'phaser';
import { VIEW } from '../config.js';
import { refreshSoundButton } from '../systems/DomControls.js';
import Input from '../systems/Input.js';
import MenuList from '../systems/MenuList.js';
import { FONT } from '../systems/PixelFont.js';
import { data, toggleSetting } from '../systems/save.js';

export default class Pause extends Phaser.Scene {
  constructor() {
    super('Pause');
  }

  create({ world }) {
    this.add.rectangle(0, 0, VIEW.width, VIEW.height, 0x0b0816, 0.82).setOrigin(0);
    this.add.bitmapText(VIEW.width / 2, 70, FONT, 'PAUSED', 24).setOrigin(0.5).setTint(0xf6d76a);
    this.controls = new Input(this);
    this.list = new MenuList(this, [
      { label: 'RESUME', action: () => this.resume() },
      { label: 'RESTART LEVEL', action: () => this.leave('Game', { world, retry: true }) },
      { label: () => `SOUND: ${data.settings.sound ? 'ON' : 'OFF'}`, action: () => { toggleSetting('sound'); refreshSoundButton(); } },
      { label: 'MAIN MENU', action: () => this.leave('Menu', { page: 'title' }) },
    ], { y: 140, gap: 34 });
  }

  update() {
    // ESC is both "pause" and "back"; either closes the menu
    const close = [this.controls.takePress('pause'), this.controls.takePress('back')].includes(true);
    if (close) this.resume();
    else {
      this.list.step(this.controls);
      // the sound button and the M key can change the setting from outside
      if (this.scene.isActive()) this.list.refresh();
    }
  }

  resume() {
    this.scene.resume('Game');
    this.scene.stop();
  }

  leave(key, data_) {
    this.scene.stop('UI');
    this.scene.stop('Game');
    this.scene.start(key, data_);
  }
}
