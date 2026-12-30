import Phaser from 'phaser';

// Shut doors block everyone until the shovel breaks them open.
export default class Doors {
  constructor(scene, level) {
    this.scene = scene;
    this.doors = level.doors.map(({ x, y }) => {
      const door = scene.physics.add.staticImage(x, y - 48, 'door');
      scene.physics.add.collider(scene.player, door);
      for (const enemy of scene.enemies) scene.physics.add.collider(enemy, door);
      return door;
    });
  }

  step(player) {
    const swing = player.strikeZone();
    if (!swing) return;
    for (const door of this.doors) {
      if (!door.body.enable || !Phaser.Geom.Intersects.RectangleToRectangle(swing, door.getBounds())) continue;
      door.body.enable = false;
      this.scene.tweens.add({ targets: door, alpha: 0.25, scaleX: 0.2, duration: 200 });
      this.scene.cameras.main.shake(80, 0.004);
    }
  }
}
