// What each enemy type does, one step at a time. Phaser-free.
// sense: { dx, dy (hero minus enemy), grounded, blocked, floorAhead, floorAt(px) }
// Returns { vx, vy, spit }; a missing vx or vy leaves that velocity alone.

export const createMind = () => ({ direction: -1, mode: 'patrol', ms: 0 });

function walk(mind, sense, speed) {
  if (sense.blocked || !sense.floorAhead) mind.direction *= -1;
  return { vx: mind.direction * speed };
}

function hop(mind, sense, s, dtMs) {
  if (!sense.grounded) return {};
  mind.ms += dtMs;
  if (mind.ms < s.waitMs || Math.abs(sense.dx) > s.sight) return { vx: 0 };
  mind.ms = 0;
  mind.direction = Math.sign(sense.dx) || mind.direction;
  // never leaps into a gap: hop on the spot instead
  const landing = mind.direction * s.hop * ((2 * s.jumpSpeed) / 1400);
  return { vx: sense.floorAt(landing) ? mind.direction * s.hop : 0, vy: -s.jumpSpeed };
}

function change(mind, mode) {
  mind.mode = mode;
  mind.ms = 0;
}

function charge(mind, sense, s, dtMs) {
  mind.ms += dtMs;
  if (mind.mode === 'windup') {
    if (mind.ms >= s.windupMs) change(mind, 'rush');
    return { vx: 0 };
  }
  if (mind.mode === 'rush') {
    if (sense.blocked || !sense.floorAhead || mind.ms >= s.rushMs) change(mind, 'rest');
    return { vx: mind.mode === 'rush' ? mind.direction * s.rush : 0 };
  }
  if (mind.mode === 'rest') {
    if (mind.ms >= s.restMs) change(mind, 'patrol');
    return { vx: 0 };
  }
  const seen = Math.abs(sense.dx) < s.sight && Math.abs(sense.dy) < 48 && Math.sign(sense.dx) === mind.direction;
  if (!seen) return walk(mind, sense, s.speed);
  change(mind, 'windup');
  return { vx: 0 };
}

function spit(mind, sense, s, dtMs) {
  mind.ms += dtMs;
  if (mind.ms < s.everyMs || Math.abs(sense.dx) > s.sight) return walk(mind, sense, s.speed);
  mind.ms = 0;
  mind.direction = Math.sign(sense.dx) || mind.direction;
  return { vx: 0, spit: true };
}

const BEHAVIOURS = {
  walk: (mind, sense, s) => walk(mind, sense, s.speed),
  jump: hop,
  charge,
  spit,
};

export function behave(mind, sense, settings, dtMs) {
  return BEHAVIOURS[settings.behaviour](mind, sense, settings, dtMs);
}
