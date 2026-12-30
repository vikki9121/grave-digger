// FPS and hitbox overlay, toggled with the backtick key.
export default class Debug {
  constructor(scene) {
    this.scene = scene;
    this.text = scene.add
      .text(4, 4, '', { fontFamily: 'monospace', fontSize: '10px', color: '#7dff9a' })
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
  }

  update(player) {
    if (!this.visible) return;
    const fps = Math.round(this.scene.game.loop.actualFps);
    this.text.setText(`FPS ${fps}\nx ${Math.round(player.x)}  y ${Math.round(player.y)}`);
  }
}
