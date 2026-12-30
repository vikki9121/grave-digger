import { VIEW } from '../config.js';
import { graphemes } from './Dialogue.js';

// Browser text, not the pixel font: it shapes Tamil correctly.
const FAMILY = '"Noto Sans Tamil", "Nirmala UI", Latha, sans-serif';
const BOX = { width: 440, height: 70, top: 32, pad: 12 };

export default class DialogueBox {
  constructor(scene) {
    const left = (VIEW.width - BOX.width) / 2;
    const panel = scene.add.rectangle(left, BOX.top, BOX.width, BOX.height, 0x120c24, 0.92).setOrigin(0).setStrokeStyle(2, 0x9a8fd0);
    const style = { fontFamily: FAMILY, fontSize: '14px', color: '#f2eeff', padding: { top: 2, bottom: 2 } };
    this.name = scene.add.text(left + BOX.pad, BOX.top + 4, '', { ...style, fontSize: '11px', color: '#f6d76a' });
    this.body = scene.add.text(left + BOX.pad, BOX.top + 22, '', { ...style, wordWrap: { width: BOX.width - BOX.pad * 2 } });
    this.more = scene.add.text(left + BOX.width - 18, BOX.top + BOX.height - 18, '▼', { ...style, fontSize: '10px' });
    this.skip = scene.add.text(left + BOX.width - 92, BOX.top + 4, 'ENTER: SKIP', { ...style, fontSize: '10px', color: '#9a8fd0' });
    this.parts = [panel, this.name, this.body, this.more, this.skip];
    this.show(null);
  }

  show(line) {
    for (const part of this.parts) part.setVisible(Boolean(line));
    if (!line) return;
    this.more.setVisible(line.waiting);
    this.skip.setVisible(line.skippable);
    this.name.setText(line.speaker);
    // wrap the whole line first, so words don't jump down while being typed
    if (line.text !== this.text) {
      this.text = line.text;
      this.letters = graphemes(this.body.getWrappedText(line.text).join('\n'));
    }
    this.body.setText((line.done ? this.letters : this.letters.slice(0, line.shown)).join(''));
  }
}
