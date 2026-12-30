// What is remembered between visits. Pure; save.js does the storing.
export const createSave = () => ({ unlocked: ['1-1'], best: {}, settings: { sound: true, shake: true, lang: 'en' } });

// Anything missing or damaged falls back to the default for that part only.
export function parseSave(text) {
  const data = createSave();
  let stored;
  try {
    stored = JSON.parse(text);
  } catch {
    return data;
  }
  if (!stored || typeof stored !== 'object') return data;
  if (Array.isArray(stored.unlocked)) {
    data.unlocked = [...new Set(['1-1', ...stored.unlocked.filter((world) => typeof world === 'string')])];
  }
  for (const [world, score] of Object.entries(stored.best ?? {})) {
    if (Number.isFinite(score)) data.best[world] = score;
  }
  for (const name of ['sound', 'shake']) {
    if (typeof stored.settings?.[name] === 'boolean') data.settings[name] = stored.settings[name];
  }
  if (stored.settings?.lang === 'ta') data.settings.lang = 'ta';
  return data;
}

export function recordResult(data, { world, total, next }) {
  data.best[world] = Math.max(total, data.best[world] ?? 0);
  if (next && !data.unlocked.includes(next)) data.unlocked.push(next);
}

export const bestTotal = (data) => Object.values(data.best).reduce((sum, score) => sum + score, 0);
