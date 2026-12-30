import levels from '../data/levels.json';
import { sfx } from '../systems/Audio.js';
import { data, persist } from '../systems/save.js';
import { recordResult } from '../systems/SaveData.js';
import EndScreen from './EndScreen.js';

export default class LevelComplete extends EndScreen {
  constructor() {
    super('LevelComplete');
  }

  create({ world, kills, points, timeBonus, total }) {
    const { next } = levels[world];
    recordResult(data, { world, total, next });
    persist();
    sfx('win');
    const rows = [`KILLS ${kills}`, `POINTS ${points}`, `TIME BONUS ${timeBonus}`, `SCORE ${total}`];
    const prompt = next ? `PRESS JUMP FOR WORLD ${next}` : 'PRESS JUMP FOR THE CREDITS';
    this.showScreen(world, `WORLD ${world} CLEAR`, rows, prompt);
    // a new level plays its opening scene
    this.next = next ? ['Game', { world: next }] : ['Menu', { page: 'credits' }];
  }
}
