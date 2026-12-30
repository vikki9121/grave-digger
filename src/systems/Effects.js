import { data } from './save.js';

// A short shake that dies away.
export function shake(scene, strength, ms = 140) {
  if (!data.settings.shake) return;
  const camera = scene.cameras.main;
  camera.shake(ms, strength, true, (cam, progress) => cam.shakeEffect.intensity.set(strength * (1 - progress)));
}

// Little square chips flying out of a hit.
export function burst(scene, x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const chip = scene.add.rectangle(x, y, 4, 4, color).setDepth(20);
    scene.tweens.add({
      targets: chip,
      x: x + (Math.random() - 0.5) * 70,
      y: y - 10 - Math.random() * 36 + Math.random() * 24,
      alpha: 0,
      duration: 320 + Math.random() * 200,
      onComplete: () => chip.destroy(),
    });
  }
}

// Freezes the action for a few frames so a hit lands with weight.
export function hitStop(scene, ms) {
  scene.hitStopMs = Math.max(scene.hitStopMs, ms);
  scene.physics.world.pause();
}

export function stepHitStop(scene, dtMs) {
  if (scene.hitStopMs <= 0) return;
  scene.hitStopMs -= dtMs;
  if (scene.hitStopMs <= 0) scene.physics.world.resume();
}
