import EndScreen from './EndScreen.js';

export default class GameOver extends EndScreen {
  constructor() {
    super('GameOver');
  }

  create({ world, kills, points }) {
    this.showScreen(world, 'GAME OVER', [`KILLS ${kills}`, `SCORE ${points}`], 'PRESS JUMP TO RETRY');
  }
}
