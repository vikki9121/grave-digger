import Phaser from 'phaser';

// see-through, so the art stays visible under the collision shapes
const TILE_STYLE = {
  tileColor: null,
  collidingTileColor: new Phaser.Display.Color(255, 150, 60, 50),
  faceColor: new Phaser.Display.Color(80, 255, 140, 255),
};

// FPS and hitbox overlay, toggled with the backtick key.
export default class Debug {
  constructor(scene, terrain) {
    this.scene = scene;
    this.terrain = terrain;
    this.tiles = scene.add.graphics().setDepth(900);
    this.text = scene.add
      .text(4, 26, '', { fontFamily: 'monospace', fontSize: '10px', color: '#7dff9a' })
      .setScrollFactor(0)
      .setDepth(1000);
    this.visible = false;
    this.apply();
    scene.input.keyboard.on('keydown', (event) => {
      if (event.code !== 'Backquote') return;
      this.visible = !this.visible;
      this.apply();
    });
  }

  apply() {
    const { world } = this.scene.physics;
    world.drawDebug = this.visible;
    world.debugGraphic.setVisible(this.visible);
    if (!this.visible) world.debugGraphic.clear();
    this.text.setVisible(this.visible);
    this.drawTiles();
  }

  drawTiles() {
    this.tiles.clear();
    if (this.visible) this.terrain.renderDebug(this.tiles, TILE_STYLE);
  }

  update(player) {
    if (!this.visible) return;
    const fps = Math.round(this.scene.game.loop.actualFps);
    this.drawTiles(); // ground changes when graves are dug or filled
    this.text.setText(`FPS ${fps}\nx ${Math.round(player.x)}  y ${Math.round(player.y)}`);
  }
}
