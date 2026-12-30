// Lives, and hits within a life. Phaser-free.
export function createHealth({ lives, hits }) {
  return { lives, hits, maxHits: hits, safeMs: 0 };
}

export function tickHealth(health, dtMs) {
  health.safeMs = Math.max(0, health.safeMs - dtMs);
}

// A hit from an enemy. Returns 'ignored', 'hurt' or 'died'.
export function takeHit(health, safeMs) {
  if (health.safeMs > 0 || health.hits <= 0) return 'ignored';
  health.hits -= 1;
  health.safeMs = safeMs;
  return health.hits > 0 ? 'hurt' : 'died';
}

// Falls and timeouts cost a whole life, whatever hits were left.
export function loseLife(health) {
  health.hits = 0;
  health.lives = Math.max(0, health.lives - 1);
  return health.lives > 0;
}

export function refill(health, safeMs) {
  health.hits = health.maxHits;
  health.safeMs = safeMs;
}
