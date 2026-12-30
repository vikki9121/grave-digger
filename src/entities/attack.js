// Shovel swing timing: windup (no damage), strike (damage), recover. Phaser-free.
export function createAttack() {
  return { phase: 'ready', ms: 0 };
}

const NEXT = { windup: 'strike', strike: 'recover', recover: 'ready' };

export function stepAttack(attack, pressed, dtMs, durations) {
  if (attack.phase === 'ready') {
    if (pressed) Object.assign(attack, { phase: 'windup', ms: durations.windup });
  } else {
    attack.ms -= dtMs;
    if (attack.ms <= 0) {
      attack.phase = NEXT[attack.phase];
      attack.ms = durations[attack.phase] ?? 0;
    }
  }
  return attack.phase;
}
