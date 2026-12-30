import script from '../data/dialogue.json';
import { DIALOGUE } from '../config.js';
import { data, toggleSetting } from './save.js';
import { createDialogue, currentLine, isBlocking, playScene, skipScene, stepDialogue, toggleLanguage } from './Dialogue.js';

const LOW_TIME = 30;

// Decides when the level's lines play, and passes the visible line to the UI.
export default class Narrator {
  constructor(scene) {
    this.scene = scene;
    this.dialogue = createDialogue(DIALOGUE);
    this.dialogue.lang = data.settings.lang;
  }

  play(name, options) {
    const lines = script.scenes[name];
    return lines ? playScene(this.dialogue, lines, options) : false;
  }

  // Plays a line the first time its moment comes, and never again this run.
  once(name) {
    if (!this.dialogue.seen.has(name) && this.play(name)) this.dialogue.seen.add(name);
  }

  // Drops any taunt, so it doesn't linger after the moment it was about.
  hush() {
    skipScene(this.dialogue);
    this.publish();
  }

  get blocking() {
    return isBlocking(this.dialogue);
  }

  step(input, dtMs) {
    if (input.takePress('language')) {
      toggleLanguage(this.dialogue);
      toggleSetting('lang');
    }
    if (input.takePress('skip')) skipScene(this.dialogue);
    // only story scenes take the buttons; during play they still jump and swing
    const advance = this.blocking && [input.takePress('jump'), input.takePress('attack')].includes(true);
    stepDialogue(this.dialogue, dtMs, advance);
    this.publish();
  }

  watch({ score, timer }) {
    if (score.points > score.kills * 100) this.once('first-burial');
    if (timer.left <= LOW_TIME) this.once('time-low');
  }

  publish() {
    const line = currentLine(this.dialogue);
    const { lang } = this.dialogue;
    this.scene.registry.set('dialogue', line && { ...line, speaker: script.speakers[line.speaker][lang], waiting: this.blocking && line.done, skippable: this.blocking });
  }
}
