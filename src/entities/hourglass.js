// The reaper's cycle: open to attack while the hourglass cools down, then a warning,
// then time slows and the reaper is shielded. Phaser-free.
export function createHourglass() {
  return { phase: 'cooldown', ms: 0 };
}

const NEXT = { cooldown: 'warning', warning: 'active', active: 'cooldown' };

export function stepHourglass(glass, dtMs, durations) {
  glass.ms += dtMs;
  if (glass.ms >= durations[glass.phase]) {
    glass.phase = NEXT[glass.phase];
    glass.ms = 0;
  }
  return glass.phase;
}

export const isVulnerable = (glass) => glass.phase !== 'active';
