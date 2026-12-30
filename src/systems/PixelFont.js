import Phaser from 'phaser';

export const FONT = 'pixel';

export function registerPixelFont(scene) {
  if (scene.cache.bitmapFont.exists(FONT)) return;
  const layout = scene.cache.json.get('font-layout');
  const config = { image: 'font', offset: { x: 0, y: 0 }, spacing: { x: 0, y: 0 }, lineSpacing: 0, ...layout };
  scene.cache.bitmapFont.add(FONT, Phaser.GameObjects.RetroFont.Parse(scene, config));
}
