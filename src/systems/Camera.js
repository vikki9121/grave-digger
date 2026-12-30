import { CAMERA, VIEW } from '../config.js';

export function followPlayer(camera, player, levelWidth) {
  camera.setBounds(0, 0, levelWidth, VIEW.height);
  camera.startFollow(player, true, CAMERA.lerp, CAMERA.lerp);
}

// Eases the view toward the direction the player faces.
export function updateLookAhead(camera, facing) {
  const target = -facing * CAMERA.lookAhead;
  camera.followOffset.x += (target - camera.followOffset.x) * CAMERA.lookLerp;
}
