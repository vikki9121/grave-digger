export const VIEW = { width: 640, height: 360 };

export const PHYSICS = {
  fps: 60, // fixed simulation rate, independent of the screen's refresh rate
  gravity: 1400, // px/s^2
};

export const PLAYER = {
  lives: 3,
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

export const CAMERA = {
  lerp: 0.12, // share of the remaining distance covered each frame
  lookAhead: 60, // px shown ahead of the facing direction
  lookLerp: 0.04,
};

export const KEYS = {
  left: ['LEFT', 'A'],
  right: ['RIGHT', 'D'],
  jump: ['Z', 'SPACE', 'UP', 'W'],
};
