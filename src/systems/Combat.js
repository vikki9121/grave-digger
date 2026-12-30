import Phaser from 'phaser';
import Enemy from '../entities/Enemy.js';
import { addKill } from './Score.js';

export function spawnEnemies(scene, level, isGrave) {
  const group = level.enemies.map((spawn) => new Enemy(scene, spawn.kind, spawn.x, spawn.y, level.map, isGrave));
  scene.physics.add.collider(group, level.terrain);
  return group;
}

// Shovel first, then contact damage, so a well-timed swing protects the hero.
export function resolveCombat({ player, enemies, score, digging, onHit }) {
  const swing = player.strikeZone();
  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    if (digging.isBuried(enemy)) {
      bury(enemy, enemy.x, score);
      continue;
    }
    const bounds = bodyBounds(enemy);
    if (swing && Phaser.Geom.Intersects.RectangleToRectangle(swing, bounds)) {
      const grave = digging.graveBehind(enemy.x, player.facing);
      if (grave) bury(enemy, digging.graveCentre(grave), score);
      else {
        enemy.kill(player.facing);
        addKill(score);
      }
    } else if (Phaser.Geom.Intersects.RectangleToRectangle(bodyBounds(player), bounds)) {
      onHit(Math.sign(player.x - enemy.x) || -player.facing);
    }
  }
}

function bury(enemy, x, score) {
  enemy.bury(x);
  addKill(score, { buried: true });
}

function bodyBounds({ body }) {
  return new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
}
