import { parseSave } from './SaveData.js';

const KEY = 'grave-digger';

// storage can be missing or refuse to write (private windows); the game goes on
function read() {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export const data = parseSave(read());

export function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // progress then lasts only for this visit
  }
}

export function toggleSetting(name) {
  const { settings } = data;
  if (name === 'lang') settings.lang = settings.lang === 'en' ? 'ta' : 'en';
  else settings[name] = !settings[name];
  persist();
}
