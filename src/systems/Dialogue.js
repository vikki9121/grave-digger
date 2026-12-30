// Typewriter dialogue state. Phaser-free; the UI scene only draws what `currentLine` returns.
const segmenter = new Intl.Segmenter('ta', { granularity: 'grapheme' });

// Whole letters as a reader sees them, so Tamil vowel signs never appear on their own.
export function graphemes(text) {
  return Array.from(segmenter.segment(text), (part) => part.segment);
}

export function createDialogue({ msPerLetter, holdMs }) {
  return { msPerLetter, holdMs, lines: [], index: 0, ms: 0, blocking: false, lang: 'en', seen: new Set() };
}

// A blocking scene waits for button presses; a taunt plays over the action and leaves by itself.
export function playScene(dialogue, lines, { blocking = false } = {}) {
  if (isBlocking(dialogue)) return false;
  // a new taunt waits its turn behind the one on screen
  if (!blocking && currentLine(dialogue)) {
    dialogue.lines = [...dialogue.lines, ...lines];
    return true;
  }
  Object.assign(dialogue, { lines, index: 0, ms: 0, blocking });
  return true;
}

export const isBlocking = (dialogue) => dialogue.blocking && dialogue.index < dialogue.lines.length;

export function currentLine(dialogue) {
  const line = dialogue.lines[dialogue.index];
  if (!line) return null;
  const text = line[dialogue.lang];
  const total = graphemes(text).length;
  const shown = Math.min(total, Math.floor(dialogue.ms / dialogue.msPerLetter));
  return { speaker: line.speaker, text, shown, done: shown >= total };
}

export function stepDialogue(dialogue, dtMs, advance = false) {
  const line = currentLine(dialogue);
  if (!line) return;
  dialogue.ms += dtMs;
  const fullMs = graphemes(line.text).length * dialogue.msPerLetter;
  // first press finishes the typing, the next one moves on
  if (advance && !line.done) dialogue.ms = fullMs;
  else if (advance || (!dialogue.blocking && dialogue.ms >= fullMs + dialogue.holdMs)) nextLine(dialogue);
}

function nextLine(dialogue) {
  dialogue.index += 1;
  dialogue.ms = 0;
}

export function skipScene(dialogue) {
  dialogue.index = dialogue.lines.length;
}

// Keeps the same share of the line typed, since the two languages differ in length.
export function toggleLanguage(dialogue) {
  const fullMs = () => {
    const line = currentLine(dialogue);
    return line ? graphemes(line.text).length * dialogue.msPerLetter : 0;
  };
  const before = fullMs();
  dialogue.lang = dialogue.lang === 'en' ? 'ta' : 'en';
  if (!before) return;
  const after = fullMs();
  // time spent holding a finished line carries over unchanged
  dialogue.ms = dialogue.ms >= before ? after + (dialogue.ms - before) : (dialogue.ms / before) * after;
}
