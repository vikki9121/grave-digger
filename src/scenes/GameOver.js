import { sfx } from '../systems/Audio.js';
import EndScreen from './EndScreen.js';

export default class GameOver extends EndScreen {
  constructor() {
    super('GameOver');
  }

  create({ world, kills, points }) {
    sfx('lose');
    this.showScreen(world, 'GAME OVER', [`KILLS ${kills}`, `SCORE ${points}`], 'PRESS JUMP TO RETRY');
  }
}
