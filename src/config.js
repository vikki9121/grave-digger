export const VIEW = { width: 640, height: 360 };

export const PHYSICS = {
  fps: 60, // fixed simulation rate, independent of the screen's refresh rate
  gravity: 1400, // px/s^2
};

export const PLAYER = {
  lives: 3,
  hits: 3, // hits per life
  runSpeed: 180, // px/s
  accel: 1400, // px/s^2, high so turning feels immediate
  airAccel: 900, // less control in the air than on the ground
  jumpVelocity: 520, // px/s; with the gravity above this peaks about 96px (3 tiles)
  jumpCut: 0.45, // upward speed kept when jump is released early (variable height)
  coyoteMs: 100, // grace time to jump after walking off a ledge
  bufferMs: 120, // a jump pressed this soon before landing still happens
  maxFall: 600, // px/s
  body: { width: 28, height: 80 }, // smaller than the art, which is forgiving
  feetY: 118, // where the feet sit inside a 128x120 sprite frame
};

export const COMBAT = {
  swingMs: { windup: 110, strike: 110, recover: 130 }, // only the strike does damage
  reach: 48, // px the shovel reaches in front of the hero's centre
  safeMs: 1200, // no damage for this long after a hit or respawn
  hurtMs: 250, // controls are lost for this long while knocked back
  knockback: { x: 180, y: 220 },
  deathMs: 1100, // fall-over pause before respawning
};

export const DIG = {
  holdMs: 600, // how long the button is held to dig or fill
  maxOpen: 2,
  buryDepth: 8, // px below ground level at which a blob counts as buried
  knockRange: 96, // a shovel hit sends a blob into a grave this close behind it
};

export const BOSS = {
  hp: 3,
  speed: 45, // px/s while open to attack
  fastSpeed: 85, // px/s while time is slowed
  cycleMs: { cooldown: 5000, warning: 900, active: 2500 }, // long openings, short slowdowns
  heroSlow: 0.55, // share of normal speed the hero keeps while time is slowed
  safeMs: 700, // no further hits or contact damage right after a hit
  knockback: 220,
  triggerDepth: 80, // px into the arena before the fight starts
};

export const HAZARDS = {
  spitSpeed: 110, // px/s, slow enough to jump over or bat away
  lifeMs: 4000,
  throwEveryMs: 2200,
  throwRange: 280, // px either side of a window
  lobSeconds: 0.9, // flight time of a thrown pot
};

export const WAVE = { count: 5, everyMs: 1500, firstAfterMs: 1200 };

export const GHOST = {
  leadPx: 90, // how far ahead of the hero it floats
  radius: 150, // hidden ledges this close (sideways) are solid
  follow: 2.5,
};

export const CURE = {
  fillMs: 45000, // DISEASE goes from empty to full
  relief: 0.15, // share of the DISEASE bar each vial takes back
  switchCooldownMs: 500,
};

export const DIALOGUE = {
  msPerLetter: 35,
  holdMs: 1800, // how long a finished taunt stays on screen
};

export const CAMERA = {
  lerp: 0.12, // share of the remaining distance covered each frame
  lookAhead: 60, // px shown ahead of the facing direction
  lookLerp: 0.04,
};

export const KEYS = {
  left: ['LEFT', 'A'],
  right: ['RIGHT', 'D'],
  jump: ['Z', 'SPACE', 'UP', 'W'],
  attack: ['X', 'J'],
  dig: ['C', 'K'],
  skip: ['ENTER'],
  language: ['L'],
  up: ['UP', 'W'],
  down: ['DOWN', 'S'],
  confirm: ['Z', 'SPACE', 'ENTER'],
  back: ['ESC', 'BACKSPACE'],
  pause: ['ESC', 'P'],
};
