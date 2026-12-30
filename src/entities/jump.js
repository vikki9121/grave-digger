// Jump timing rules (coyote time, jump buffer, variable height), kept free of
// Phaser so they can be tested.
export function createJumpState() {
  return { coyote: 0, buffer: 0, rising: false };
}

export function stepJump(state, { onGround, pressed, held, vy }, dtMs, { coyoteMs, bufferMs }) {
  state.coyote = onGround ? coyoteMs : Math.max(0, state.coyote - dtMs);
  state.buffer = pressed ? bufferMs : Math.max(0, state.buffer - dtMs);

  if (state.buffer > 0 && state.coyote > 0) {
    state.buffer = 0;
    state.coyote = 0;
    state.rising = true;
    return { jump: true, cut: false };
  }

  if (state.rising && vy >= 0) state.rising = false;
  const cut = state.rising && !held;
  if (cut) state.rising = false;
  return { jump: false, cut };
}
