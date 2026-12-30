// Loads a Tiled map: tile layers, terrain collision and named points.
const DEPTH = { background: -2, terrain: 0, props: -1, foreground: 10 };
// ledges only the ghost can show; not every map has them
const HIDDEN_LAYER = 'hidden';

export function loadLevel(scene, key) {
  const map = scene.make.tilemap({ key });
  const tiles = map.addTilesetImage('tiles', 'tiles');
  const layers = {};
  for (const [name, depth] of Object.entries(DEPTH)) {
    layers[name] = map.createLayer(name, tiles).setDepth(depth);
  }
  setCollision(layers.terrain);
  const hidden = map.getLayerIndexByName(HIDDEN_LAYER) === null ? null : map.createLayer(HIDDEN_LAYER, tiles).setDepth(0);
  const { objects } = map.getObjectLayer('objects');
  const enemies = objects.filter((o) => o.type === 'enemy').map((o) => ({ kind: o.name, x: o.x, y: o.y }));
  const places = (type) => objects.filter((o) => o.type === type).map((o) => ({ x: o.x, y: o.y }));
  // objects a level can have many of; every other object is a named point
  const many = ['enemy', 'thrower', 'door', 'vial', 'switch'];
  const points = Object.fromEntries(objects.filter((o) => !many.includes(o.type)).map((o) => [o.name, { x: o.x, y: o.y }]));
  return { map, terrain: layers.terrain, points, enemies, throwers: places('thrower'), doors: places('door'), vials: places('vial'), switches: places('switch'), hidden, width: map.widthInPixels, height: map.heightInPixels };
}

function setCollision(terrain) {
  terrain.setCollisionByProperty({ collides: true });
  terrain.forEachTile((tile) => {
    // ledges only catch from above, so the hero can walk under and jump through
    if (tile.properties.oneWay) tile.setCollision(false, false, true, false);
  });
  terrain.calculateFacesWithin();
}
