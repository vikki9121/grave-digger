import * as pad from './virtualPad.js';
import { data, toggleSetting } from './save.js';

// Buttons drawn over the page: sound on/off everywhere, and touch controls in play.
const TOUCH = [
  ['left', '◀', 'left'], ['right', '▶', 'right'], ['dig', 'DIG', 'digger'],
  ['attack', 'HIT', 'hit'], ['jump', 'JUMP', 'jump'], ['pause', 'II', 'pause'],
];

let touchRoot = null;
let soundButton = null;
let playing = false;
let touched = window.matchMedia?.('(pointer: coarse)').matches ?? false;

function button(parent, className, text) {
  const element = document.createElement('button');
  element.className = className;
  element.textContent = text;
  element.tabIndex = -1; // keys such as space must never press it
  parent.append(element);
  return element;
}

function holdable(element, action) {
  const release = () => pad.set('touch', action, false);
  element.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    pad.set('touch', action, true);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) element.addEventListener(type, release);
}

export function refreshSoundButton() {
  soundButton.textContent = data.settings.sound ? 'SOUND ON' : 'SOUND OFF';
}

export function toggleSound() {
  toggleSetting('sound');
  refreshSoundButton();
}

function update() {
  touchRoot.hidden = !(playing && touched);
  if (touchRoot.hidden) for (const [action] of TOUCH) pad.set('touch', action, false);
}

export function showTouch(visible) {
  playing = visible;
  if (touchRoot) update();
}

// Keeps the corner buttons above the picture when there is room (phones held upright),
// otherwise just under its top bar.
function placeCorner(game) {
  const picture = game.canvas.getBoundingClientRect();
  const top = picture.top >= 80 ? picture.top - 74 : picture.top + picture.height * 0.09;
  const right = window.innerWidth - picture.right + 8;
  for (const element of document.querySelectorAll('button.sound, button.pause')) {
    element.style.right = `${right}px`;
    element.style.top = `${element.classList.contains('pause') ? top + 34 : top}px`;
  }
}

export function createDomControls(game) {
  touchRoot = document.createElement('div');
  touchRoot.id = 'touch';
  document.body.append(touchRoot);
  for (const [action, text, className] of TOUCH) holdable(button(touchRoot, `pad ${className}`, text), action);
  soundButton = button(document.body, 'sound', '');
  soundButton.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    toggleSound();
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM' && !event.repeat) toggleSound();
  });
  window.addEventListener('touchstart', () => {
    touched = true;
    update();
  }, { passive: true });
  refreshSoundButton();
  update();
  // after the game has resized its canvas
  const place = () => requestAnimationFrame(() => placeCorner(game));
  game.events.once('ready', place);
  window.addEventListener('resize', place);
}
