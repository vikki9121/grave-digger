import { VIEW } from '../config.js';

// [texture, top edge, share of the camera's movement]
const LAYERS = [
  ['sky', 0, 0],
  ['trees', 116, 0.15],
  ['graves', 188, 0.4],
];

export function createParallax(scene) {
  const layers = LAYERS.map(([key, y, factor], i) => {
    const height = scene.textures.get(key).getSourceImage().height;
    const sprite = scene.add.tileSprite(0, y, VIEW.width, height, key).setOrigin(0).setScrollFactor(0).setDepth(-20 + i);
    return { sprite, factor };
  });
  return (scrollX) => {
    for (const { sprite, factor } of layers) sprite.tilePositionX = Math.round(scrollX * factor);
  };
}
