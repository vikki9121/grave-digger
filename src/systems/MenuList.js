import { VIEW } from '../config.js';
import { sfx } from './Audio.js';
import { FONT } from './PixelFont.js';

// A column of choices: up/down and confirm, or tap. Items: { label, action, locked }.
export default class MenuList {
  constructor(scene, items, { y, gap = 26, size = 16 }) {
    this.items = items;
    this.index = 0;
    this.texts = items.map((item, i) => {
      const text = scene.add.bitmapText(VIEW.width / 2, y + i * gap, FONT, '', size).setOrigin(0.5);
      text.setInteractive().on('pointerover', () => this.point(i)).on('pointerdown', () => {
        this.point(i);
        this.choose();
      });
      return text;
    });
    this.refresh();
  }

  point(index) {
    if (this.items[index].locked) return;
    this.index = index;
    this.refresh();
  }

  step(controls) {
    const move = Number(controls.takePress('down')) - Number(controls.takePress('up'));
    if (move) this.move(move);
    if (controls.takePress('confirm')) this.choose();
  }

  // Skips over locked items.
  move(direction) {
    const count = this.items.length;
    let next = this.index;
    do next = (next + direction + count) % count;
    while (this.items[next].locked);
    this.index = next;
    sfx('move');
    this.refresh();
  }

  choose() {
    const item = this.items[this.index];
    if (item.locked) return;
    sfx('select');
    item.action();
    // the action may have left this screen
    if (this.texts[0].active) this.refresh();
  }

  refresh() {
    this.items.forEach((item, i) => {
      const label = typeof item.label === 'function' ? item.label() : item.label;
      const chosen = i === this.index;
      const text = this.texts[i];
      text.setText(chosen ? `- ${label} -` : label).setTint(item.locked ? 0x55506e : chosen ? 0xf6d76a : 0xf2eeff);
      // the clickable area was sized before there was any text; fit it to the label
      text.input.hitArea.setTo(-8, -5, text.width + 16, text.height + 10);
    });
  }
}
