export const POINTS = { kill: 100, buried: 300 };

export function createScore() {
  return { kills: 0, points: 0 };
}

export function addKill(score, { buried = false } = {}) {
  score.kills += 1;
  score.points += buried ? POINTS.buried : POINTS.kill;
}

export function padNumber(value) {
  return String(value).padStart(3, '0');
}
