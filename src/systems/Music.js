import { data } from './save.js';

// The soundtrack slot. Silent until assets.json names a "music" file.
export function startMusic(game) {
  if (!game.cache.audio.exists('music') || game.sound.get('music')) return;
  game.sound.add('music', { loop: true, volume: 0.4 }).play();
}

// Follows the sound setting, which the menu, the button and the M key can change.
export function watchMusic(game) {
  game.events.on('prestep', () => {
    const mute = !data.settings.sound;
    if (game.sound.mute !== mute) game.sound.mute = mute;
  });
}
