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

export function createDomControls() {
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
}
