import { CAMERA, VIEW } from '../config.js';

// Maps are a little taller than the screen; the bounds keep the floor in view.
export function followPlayer(camera, player, { width, height }) {
  camera.setBounds(0, height - VIEW.height, width, VIEW.height);
  camera.startFollow(player, true, CAMERA.lerp, CAMERA.lerp);
}

// Eases the view toward the direction the player faces.
export function updateLookAhead(camera, facing) {
  const target = -facing * CAMERA.lookAhead;
  camera.followOffset.x += (target - camera.followOffset.x) * CAMERA.lookLerp;
}
