import Phaser from 'phaser';
import { PHYSICS, VIEW } from './config.js';
import Boot from './scenes/Boot.js';
import Preload from './scenes/Preload.js';
import UI from './scenes/UI.js';
import Game from './scenes/Game.js';
import GameOver from './scenes/GameOver.js';
import LevelComplete from './scenes/LevelComplete.js';
import Menu from './scenes/Menu.js';
import Pause from './scenes/Pause.js';
import Splash from './scenes/Splash.js';
import { initAudio } from './systems/Audio.js';
import { createDomControls } from './systems/DomControls.js';
import { watchGamepads } from './systems/gamepad.js';
import { watchMusic } from './systems/Music.js';

// A whole number of screen (device) pixels per game pixel keeps them all the same
// size, also with display scaling. Windows smaller than 640x360 shrink to fit.
function zoomFor(width, height) {
  const fit = Math.min(width / VIEW.width, height / VIEW.height);
  const ratio = window.devicePixelRatio || 1;
  return fit >= 1 ? Math.floor(fit * ratio) / ratio : fit;
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: VIEW.width,
  height: VIEW.height,
  backgroundColor: '#1b1830',
  pixelArt: true,
  scale: { mode: Phaser.Scale.NONE, zoom: zoomFor(window.innerWidth, window.innerHeight) },
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: PHYSICS.gravity }, fps: PHYSICS.fps, fixedStep: true, debug: true },
  },
  scene: [Boot, Preload, Splash, Menu, Game, UI, GameOver, LevelComplete, Pause],
});

createDomControls(game);
watchGamepads(game);
watchMusic(game);
game.events.once('ready', () => initAudio(game));

window.addEventListener('resize', () => game.scale.setZoom(zoomFor(window.innerWidth, window.innerHeight)));

if (import.meta.env.DEV) window.game = game; // handy in the browser console
