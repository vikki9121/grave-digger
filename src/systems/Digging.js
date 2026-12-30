import { DIG } from '../config.js';
import { graveAt, graveInPath, overlapsGrave, planDig } from '../entities/graves.js';
import { sfx } from './Audio.js';
import { burst, shake } from './Effects.js';
import { FONT } from './PixelFont.js';

const SOFT_TILE = 4;
const SCENERY = ['background', 'props', 'foreground'];

// Holding the dig button: progress bar, removing and restoring ground, burying.
export default class Digging {
  constructor(scene, level) {
    this.scene = scene;
    this.level = level;
    this.map = level.map;
    this.row = level.points.start.y / level.map.tileHeight; // the ground's surface row
    this.surface = level.points.start.y;
    this.graves = [];
    this.elapsed = 0;
    this.waitForRelease = false;
    this.bar = scene.add.graphics().setDepth(20);
  }

  step(player, held, dtMs, others) {
    if (!held) this.waitForRelease = false;
    const plan = player.digging && !this.waitForRelease ? this.plan(player) : null;
    this.bar.clear();
    if (!plan) {
      this.cancel();
      return;
    }
    const refusal = this.refusal(plan, others);
    if (refusal) {
      this.cancel();
      this.say(player, refusal);
      this.waitForRelease = true;
      return;
    }
    // turning round or stepping to another spot starts the work again
    const target = `${plan.type}:${plan.grave.column}`;
    if (target !== this.target) this.elapsed = 0;
    this.target = target;
    this.elapsed += dtMs;
    this.drawProgress(plan.grave);
    if (this.elapsed < DIG.holdMs) return;
    if (plan.type === 'dig') this.open(plan.grave);
    else this.close(plan.grave);
    // one press, one job; otherwise holding on would fill what was just dug
    this.waitForRelease = true;
    this.cancel();
  }

  // Why the plan can't be carried out, as a note for the player, or null.
  refusal({ type, grave }, others) {
    if (type === 'full') return 'FILL ONE FIRST';
    const inTheWay = type === 'fill' && others.some((thing) => overlapsGrave(grave, thing.body, this.map.tileWidth));
    return inTheWay ? 'STEP BACK' : null;
  }

  cancel() {
    this.elapsed = 0;
    this.target = null;
    this.bar.clear();
  }

  plan(player) {
    // only from ground level: not from a ledge above or from inside a grave
    if (Math.abs(player.body.bottom - this.surface) > 2) return null;
    return planDig({
      graves: this.graves,
      body: player.body,
      facing: player.facing,
      tileSize: this.map.tileWidth,
      maxOpen: DIG.maxOpen,
      isSoft: (column) => Boolean(this.map.getTileAt(column, this.row, false, 'terrain')?.properties.soft),
    });
  }

  open({ column, width }) {
    const tile = this.map.tileWidth;
    for (let c = column; c < column + width; c++) this.map.removeTileAt(c, this.row, true, true, 'terrain');
    const hole = this.scene.add.rectangle(column * tile, this.surface, width * tile, this.map.tileHeight, 0x120a18).setOrigin(0).setDepth(-0.5);
    this.showScenery(column, width, false);
    this.graves.push({ column, width, hole });
    burst(this.scene, (column + width / 2) * tile, this.surface, 0x7d5348, 12);
    shake(this.scene, 0.004, 100);
    sfx('dig');
  }

  close(grave) {
    sfx('dig');
    for (let c = grave.column; c < grave.column + grave.width; c++) {
      const tile = this.map.putTileAt(SOFT_TILE, c, this.row, true, 'terrain');
      tile.properties = { collides: true, soft: true };
      // tiles put back at runtime start without collision
      tile.setCollision(true);
    }
    this.level.terrain.calculateFacesWithin();
    this.showScenery(grave.column, grave.width, true);
    grave.hole.destroy();
    this.graves.splice(this.graves.indexOf(grave), 1);
  }

  // Grass and fences standing on the dug tiles would otherwise float over the hole.
  showScenery(column, width, visible) {
    for (const layer of SCENERY) {
      for (let c = column; c < column + width; c++) this.map.getTileAt(c, this.row - 1, false, layer)?.setVisible(visible);
    }
  }

  // True once an enemy has dropped below ground level inside a grave.
  isBuried(enemy) {
    const column = Math.floor(enemy.body.center.x / this.map.tileWidth);
    return Boolean(graveAt(this.graves, column)) && enemy.body.bottom > this.surface + DIG.buryDepth;
  }

  graveBehind(x, direction) {
    return graveInPath(this.graves, x, direction, DIG.knockRange, this.map.tileWidth);
  }

  graveCentre(grave) {
    return (grave.column + grave.width / 2) * this.map.tileWidth;
  }

  drawProgress({ column, width }) {
    const x = column * this.map.tileWidth + 4;
    const full = width * this.map.tileWidth - 8;
    this.bar.fillStyle(0x0b0816, 0.8).fillRect(x, this.surface - 12, full, 6);
    this.bar.fillStyle(0xf6d76a).fillRect(x + 1, this.surface - 11, (full - 2) * Math.min(1, this.elapsed / DIG.holdMs), 4);
  }

  say(player, text) {
    const note = this.scene.add.bitmapText(player.x, player.body.top - 14, FONT, text, 8).setOrigin(0.5).setDepth(21);
    this.scene.tweens.add({ targets: note, y: note.y - 16, alpha: 0, duration: 900, onComplete: () => note.destroy() });
  }
}
