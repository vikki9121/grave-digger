import * as pad from './virtualPad.js';

// standard gamepad layout: button number -> actions
const BUTTONS = {
  0: ['jump', 'confirm'], 1: ['dig', 'back'], 2: ['attack'], 3: ['dig'], 4: ['language'],
  8: ['skip'], 9: ['pause'], 12: ['up'], 13: ['down'], 14: ['left'], 15: ['right'],
};
const STICK = 0.5; // how far the stick must lean to count
const ACTIONS = [...new Set([...Object.values(BUTTONS).flat()])];

export function actionsFor({ buttons, axes }) {
  const down = new Set(Object.entries(BUTTONS).flatMap(([i, actions]) => (buttons[i]?.pressed ? actions : [])));
  const [x = 0, y = 0] = axes;
  if (x < -STICK) down.add('left');
  if (x > STICK) down.add('right');
  if (y < -STICK) down.add('up');
  if (y > STICK) down.add('down');
  return down;
}

export function watchGamepads(game) {
  game.events.on('prestep', () => {
    const connected = [...(navigator.getGamepads?.() ?? [])].filter(Boolean);
    const down = new Set(connected.flatMap((one) => [...actionsFor(one)]));
    for (const action of ACTIONS) pad.set('gamepad', action, down.has(action));
  });
}
