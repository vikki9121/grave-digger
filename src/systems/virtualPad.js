// Buttons that aren't keys (touch screen, gamepad), merged by action name.
const held = new Map(); // action -> sources holding it
const listeners = new Set();

export function set(source, action, down) {
  const sources = held.get(action) ?? new Set();
  held.set(action, sources);
  if (!down) {
    sources.delete(source);
    return;
  }
  if (sources.has(source)) return;
  sources.add(source);
  for (const listener of listeners) listener(action);
}

export const isHeld = (action) => Boolean(held.get(action)?.size);

export function onPress(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
