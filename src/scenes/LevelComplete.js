import levels from '../data/levels.json';
import EndScreen from './EndScreen.js';

export default class LevelComplete extends EndScreen {
  constructor() {
    super('LevelComplete');
  }

  create({ world, kills, points, timeBonus, total }) {
    const rows = [`KILLS ${kills}`, `POINTS ${points}`, `TIME BONUS ${timeBonus}`, `SCORE ${total}`];
    const { next } = levels[world];
    const prompt = next ? `PRESS JUMP FOR WORLD ${next}` : 'PRESS JUMP TO PLAY AGAIN';
    this.showScreen(world, `WORLD ${world} CLEAR`, rows, prompt);
    // a new level plays its opening scene; the last one just replays
    if (next) this.nextRun = { world: next };
  }
}
