import Phaser from 'phaser';
import { VIEW } from '../config.js';
import levels from '../data/levels.json';
import { refreshSoundButton } from '../systems/DomControls.js';
import Input from '../systems/Input.js';
import MenuList from '../systems/MenuList.js';
import { FONT } from '../systems/PixelFont.js';
import { data, toggleSetting } from '../systems/save.js';
import { bestTotal } from '../systems/SaveData.js';

const HELP = [
  'MOVE: A D OR ARROWS',
  'JUMP: Z OR SPACE      SHOVEL: X',
  'DIG OR FILL: HOLD C ON SOFT GROUND',
  'PAUSE: ESC   SOUND: M   TAMIL: L',
  'GAMEPAD: A JUMP  X SHOVEL  Y DIG',
  'TOUCH: USE THE ON-SCREEN BUTTONS',
];

const CREDITS = [
  'GRAVE DIGGER',
  'HERO ART FROM THE REFERENCE VIDEO',
  'USED WITH PERMISSION',
  'BUILT WITH PHASER AND VITE',
  'TAMIL FONT: NOTO SANS TAMIL - OFL',
  'SOUND EFFECTS ARE GENERATED',
  'THANKS FOR PLAYING!',
];

// The title screen and the pages behind it.
export default class Menu extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create({ page = 'title' } = {}) {
    this.page = page;
    this.add.image(0, 0, 'sky').setOrigin(0);
    this.add.rectangle(0, 0, VIEW.width, VIEW.height, 0x0b0816, page === 'title' ? 0.25 : 0.7).setOrigin(0);
    this.controls = new Input(this);
    const build = { title: this.title, levels: this.levels, settings: this.settings, controls: this.help, credits: this.credits };
    build[page].call(this);
  }

  update() {
    this.list.step(this.controls);
    // the sound button and the M key can change a setting from outside
    if (this.page === 'settings') this.list.refresh();
    if (this.controls.takePress('back') && this.page !== 'title') this.open('title');
  }

  open(page) {
    this.scene.restart({ page });
  }

  heading(text, size = 24) {
    this.add.bitmapText(VIEW.width / 2, 50, FONT, text, size).setOrigin(0.5).setTint(0xf6d76a);
  }

  lines(rows, y) {
    rows.forEach((row, i) => this.add.bitmapText(VIEW.width / 2, y + i * 22, FONT, row, 8).setOrigin(0.5).setTint(0xf2eeff));
  }

  back(y) {
    this.list = new MenuList(this, [{ label: 'BACK', action: () => this.open('title') }], { y });
  }

  title() {
    this.heading('GRAVE DIGGER', 32);
    this.add.image(120, 250, 'hero', 'lean').setScale(1.5);
    const best = bestTotal(data);
    if (best) this.lines([`BEST SCORE ${best}`], 90);
    const pages = [['PLAY', 'levels'], ['SETTINGS', 'settings'], ['CONTROLS', 'controls'], ['CREDITS', 'credits']];
    this.list = new MenuList(this, pages.map(([label, page]) => ({ label, action: () => this.open(page) })), { y: 180, gap: 30 });
  }

  levels() {
    this.heading('CHOOSE A LEVEL');
    const items = Object.keys(levels).map((world) => {
      const locked = !data.unlocked.includes(world);
      const best = data.best[world];
      const note = locked ? '  LOCKED' : best ? `  BEST ${best}` : '';
      return { label: `WORLD ${world}${note}`, locked, action: () => this.scene.start('Game', { world }) };
    });
    items.push({ label: 'BACK', action: () => this.open('title') });
    this.list = new MenuList(this, items, { y: 110, gap: 30 });
    // start on the newest level reached
    this.list.point(Object.keys(levels).findLastIndex((world) => data.unlocked.includes(world)));
  }

  settings() {
    this.heading('SETTINGS');
    const onOff = (name) => (data.settings[name] ? 'ON' : 'OFF');
    this.list = new MenuList(this, [
      { label: () => `SOUND: ${onOff('sound')}`, action: () => { toggleSetting('sound'); refreshSoundButton(); } },
      { label: () => `STORY TEXT: ${data.settings.lang === 'ta' ? 'TAMIL' : 'ENGLISH'}`, action: () => toggleSetting('lang') },
      { label: () => `SCREEN SHAKE: ${onOff('shake')}`, action: () => toggleSetting('shake') },
      { label: 'BACK', action: () => this.open('title') },
    ], { y: 130, gap: 36 });
  }

  help() {
    this.heading('CONTROLS');
    this.lines(HELP, 110);
    this.back(300);
  }

  credits() {
    this.heading('CREDITS');
    this.lines(CREDITS, 100);
    this.back(310);
  }
}
