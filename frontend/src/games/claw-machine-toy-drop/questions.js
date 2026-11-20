import { WORDS } from '../shared/content/words.js?v=11';
export const practiceName = (c) => 'Vocabulary · ' + c.difficulty + ' · 10 distinct questions';
export function buildQuestions(c) {
  const words = WORDS[c.difficulty];
  if (!words) throw Error('Choose a valid difficulty.');
  return words.map((w, i) => ({
    id: 'word-' + w.word,
    input: 'choice',
    word: w.word,
    definition: w.definition,
    hint: w.hint,
    prompt: w.definition,
    answer: w.word,
    options: [w, ...[1, 3, 5].map((offset) => words[(i + offset) % words.length])].map((other) => ({
      value: other.word,
      label: other.word
    }))
  }));
}
