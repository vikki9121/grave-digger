import { data } from './save.js';

// Generated effects, no sound files. [wave, from Hz, to Hz, milliseconds, volume]
const SOUNDS = {
  jump: ['square', 220, 440, 110, 0.05],
  swing: ['noise', 900, 300, 90, 0.08],
  hurt: ['sawtooth', 300, 90, 220, 0.1],
  die: ['sawtooth', 260, 40, 700, 0.1],
  kill: ['square', 520, 130, 140, 0.08],
  bury: ['triangle', 160, 50, 320, 0.2],
  dig: ['noise', 500, 120, 180, 0.14],
  door: ['noise', 260, 80, 260, 0.2],
  lever: ['square', 110, 330, 180, 0.07],
  vial: ['triangle', 660, 1320, 220, 0.12],
  checkpoint: ['triangle', 440, 880, 320, 0.12],
  spit: ['sine', 500, 220, 130, 0.1],
  clink: ['square', 1400, 1200, 60, 0.04],
  bosshit: ['sawtooth', 200, 60, 260, 0.14],
  win: ['triangle', 392, 1046, 600, 0.14],
  lose: ['triangle', 330, 82, 800, 0.14],
  move: ['square', 330, 330, 40, 0.04],
  select: ['square', 440, 660, 90, 0.05],
};

let context = null;
let noise = null;

// Phaser creates the context and unlocks it on the first key, click or touch.
export function initAudio(game) {
  context = game.sound.context ?? null;
}

export function sfx(name) {
  // nothing before the first interaction, and nothing while muted
  if (!data.settings.sound || context?.state !== 'running') return;
  const [wave, from, to, ms, volume] = SOUNDS[name];
  const start = context.currentTime;
  const end = start + ms / 1000;
  const gain = context.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, end);
  gain.connect(context.destination);
  const { source, pitch } = wave === 'noise' ? noiseSource() : toneSource(wave);
  pitch.setValueAtTime(from, start);
  pitch.exponentialRampToValueAtTime(to, end);
  if (source.filter) source.connect(source.filter).connect(gain);
  else source.connect(gain);
  source.start(start);
  source.stop(end);
}

function toneSource(wave) {
  const source = context.createOscillator();
  source.type = wave;
  return { source, pitch: source.frequency };
}

// Hiss through a sweeping filter, for digging and swinging.
function noiseSource() {
  if (!noise) {
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const source = context.createBufferSource();
  source.buffer = noise;
  const filter = context.createBiquadFilter();
  source.filter = filter;
  return { source, pitch: filter.frequency };
}
