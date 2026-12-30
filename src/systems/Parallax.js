import { VIEW } from '../config.js';

// theme -> [texture, top edge, share of the camera's movement]
const THEMES = {
  graveyard: [['sky', 0, 0], ['trees', 116, 0.15], ['graves', 188, 0.4]],
  street: [['sky-dusk', 0, 0], ['houses-far', 90, 0.15], ['houses', 76, 0.4]],
  spiral: [],
  house: [['wall-house', 0, 0.3]],
  lab: [['wall-lab', 0, 0.3]],
};

export function createParallax(scene, theme) {
  if (theme === 'spiral') return createSpiral(scene);
  const layers = THEMES[theme].map(([key, y, factor], i) => {
    const height = scene.textures.get(key).getSourceImage().height;
    const sprite = scene.add.tileSprite(0, y, VIEW.width, height, key).setOrigin(0).setScrollFactor(0).setDepth(-20 + i);
    return { sprite, factor };
  });
  return (scrollX) => {
    for (const { sprite, factor } of layers) sprite.tilePositionX = Math.round(scrollX * factor);
  };
}

// The nightmare: a slowly turning cyan spiral.
function createSpiral(scene) {
  const spiral = scene.add.image(VIEW.width / 2, VIEW.height / 2, 'spiral').setScrollFactor(0).setDepth(-20);
  return () => spiral.setRotation(scene.time.now / 1400);
}
