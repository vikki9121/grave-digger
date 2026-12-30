import Phaser from 'phaser';
import Enemy from '../entities/Enemy.js';
import { addKill } from './Score.js';

export function spawnEnemies(scene, level) {
  const group = level.enemies.map((spawn) => new Enemy(scene, spawn.kind, spawn.x, spawn.y, level.map));
  scene.physics.add.collider(group, level.terrain);
  return group;
}

// Shovel first, then contact damage, so a well-timed swing protects the hero.
export function resolveCombat(player, enemies, score, onHit) {
  const swing = player.strikeZone();
  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    const bounds = enemyBounds(enemy);
    if (swing && Phaser.Geom.Intersects.RectangleToRectangle(swing, bounds)) {
      enemy.kill(player.facing);
      addKill(score);
    } else if (Phaser.Geom.Intersects.RectangleToRectangle(bodyBounds(player), bounds)) {
      onHit(Math.sign(player.x - enemy.x) || -player.facing);
    }
  }
}

function bodyBounds({ body }) {
  return new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
}

function enemyBounds(enemy) {
  return bodyBounds(enemy);
}
