import { COMBAT } from '../config.js';
import { loseLife, refill, takeHit } from './Health.js';

// What happens to the hero: hits, death, respawn, game over.
export default class Life {
  constructor(player, health, { onRespawn, onGameOver }) {
    this.player = player;
    this.health = health;
    this.onRespawn = onRespawn;
    this.onGameOver = onGameOver;
    this.deadMs = 0;
    this.over = false;
  }

  get dead() {
    return this.deadMs > 0 || this.over;
  }

  hit(fromDirection) {
    if (this.dead) return;
    const result = takeHit(this.health, COMBAT.safeMs);
    if (result === 'hurt') this.player.hurt(fromDirection);
    if (result === 'died') this.die();
  }

  // Also used for falls and running out of time.
  die() {
    if (this.dead) return;
    this.alive = loseLife(this.health);
    this.deadMs = COMBAT.deathMs;
    this.player.fallDown();
  }

  step(dtMs) {
    if (this.deadMs <= 0) return;
    this.deadMs -= dtMs;
    if (this.deadMs > 0) return;
    if (!this.alive) {
      this.over = true;
      this.onGameOver();
      return;
    }
    refill(this.health, COMBAT.safeMs);
    this.player.respawn();
    this.onRespawn();
  }
}
