import Phaser from 'phaser';
import Enemy from '../entities/Enemy.js';
import { sfx } from './Audio.js';
import { burst, hitStop, shake } from './Effects.js';
import { addKill } from './Score.js';

const SLIME = { yellow: 0xf6d76a, 'blob-blue': 0x4aa8ff, 'blob-red': 0xf0574f, 'blob-green': 0x6fd44f, rider: 0x8f7fc0 };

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
        burst(enemy.scene, enemy.x, enemy.y, SLIME[enemy.texture.key] ?? SLIME.yellow);
        hitStop(enemy.scene, 60);
        shake(enemy.scene, 0.004, 90);
        sfx('kill');
        enemy.kill(player.facing);
        addKill(score);
      }
    } else if (Phaser.Geom.Intersects.RectangleToRectangle(bodyBounds(player), bounds)) {
      onHit(Math.sign(player.x - enemy.x) || -player.facing);
    }
  }
}

function bury(enemy, x, score) {
  burst(enemy.scene, x, enemy.y, 0x7d5348, 14);
  shake(enemy.scene, 0.006);
  sfx('bury');
  enemy.bury(x);
  addKill(score, { buried: true });
}

function bodyBounds({ body }) {
  return new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
}
