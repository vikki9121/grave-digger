// Rules for dug graves: where one may go, filling, and what counts as buried. Phaser-free.
// A grave is { column, width } in tiles, in the ground's surface row.

export const covers = (grave, column) => column >= grave.column && column < grave.column + grave.width;

export const graveAt = (graves, column) => graves.find((grave) => covers(grave, column));

// The first column wholly in front of the hero, so the ground underfoot is never removed.
export function columnAhead({ left, right }, facing, tileSize) {
  return facing > 0 ? Math.ceil(right / tileSize) : Math.floor(left / tileSize) - 1;
}

// What holding the dig button would do right now:
// { type: 'fill', grave } | { type: 'dig', grave } | { type: 'full' } | null
export function planDig({ graves, body, facing, tileSize, maxOpen, isSoft }) {
  const first = columnAhead(body, facing, tileSize);
  // also look one column back: standing right at an edge puts the grave under the toes
  const open = graveAt(graves, first) ?? graveAt(graves, first - facing);
  if (open) return { type: 'fill', grave: open };
  const column = facing > 0 ? first : first - 1;
  if (!isSoft(column) || !isSoft(column + 1)) return null;
  if (graves.length >= maxOpen) return { type: 'full' };
  return { type: 'dig', grave: { column, width: 2 } };
}

export function overlapsGrave(grave, { left, right }, tileSize) {
  return right > grave.column * tileSize && left < (grave.column + grave.width) * tileSize;
}

// The nearest grave a knocked enemy would fly into, within `range` px in that direction.
export function graveInPath(graves, x, direction, range, tileSize) {
  let best = null;
  let bestDistance = range;
  for (const grave of graves) {
    const centre = (grave.column + grave.width / 2) * tileSize;
    const distance = (centre - x) * direction;
    if (distance > 0 && distance <= bestDistance) {
      best = grave;
      bestDistance = distance;
    }
  }
  return best;
}
