import EndScreen from './EndScreen.js';

export default class LevelComplete extends EndScreen {
  constructor() {
    super('LevelComplete');
  }

  create({ world, kills, points, timeBonus, total }) {
    const rows = [`KILLS ${kills}`, `POINTS ${points}`, `TIME BONUS ${timeBonus}`, `SCORE ${total}`];
    this.showScreen(world, `WORLD ${world} CLEAR`, rows, 'PRESS JUMP TO PLAY AGAIN');
  }
}
