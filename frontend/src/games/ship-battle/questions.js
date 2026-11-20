import { TOPICS } from '../shared/content/topics.js?v=11';
import { WORDS } from '../shared/content/words.js?v=11';
import { arithmetic } from '../shared/content/arithmetic.js?v=11';
export function practiceName(c) {
  return 'Ship learning challenges · ' + c.topic + ' · ' + c.difficulty + ' · 10 questions';
}
export function buildQuestions(c) {
  if (c.topic === 'math') return arithmetic(c.difficulty);
  const level = c.difficulty === 'advanced' ? 'hard' : c.difficulty;
  const words = WORDS[level];
  if (c.topic === 'vocabulary' || c.topic === 'spelling')
    return words.map((w, i) => ({
      id: c.topic + '-' + w.word,
      input: 'choice',
      prompt: c.topic === 'vocabulary' ? w.definition : 'Choose the spelling for: ' + w.definition,
      answer: w.word,
      options: (c.topic === 'spelling' && w.wrong
        ? [w.word, ...w.wrong]
        : [w.word, ...[1, 3, 5].map((n) => words[(i + n) % words.length].word)]
      ).map((value) => ({ value, label: value })),
      hint: w.hint
    }));
  const sets = {
    phonics: {
      easy: [
        ['Which word starts with /b/?', ['bat', 'cat', 'sun', 'hen'], 'bat'],
        ['Which word rhymes with hen?', ['pen', 'dog', 'cup', 'hat'], 'pen'],
        ['Which word ends with /t/?', ['hat', 'sun', 'pig', 'dog'], 'hat'],
        ['Which letter starts fish?', ['f', 'm', 't', 'b'], 'f'],
        ['Which word has the short u sound?', ['cup', 'cat', 'hen', 'pig'], 'cup']
      ],
      medium: [
        ['Which pair makes the sound at the start of ship?', ['sh', 'ch', 'th', 'ck'], 'sh'],
        ['Which word rhymes with light?', ['night', 'leaf', 'boat', 'cake'], 'night'],
        ['Which word starts with a consonant blend?', ['frog', 'apple', 'egg', 'ice'], 'frog'],
        ['Which word has a long a sound?', ['cake', 'cat', 'cap', 'can'], 'cake'],
        ['Which word has two syllables?', ['rabbit', 'cat', 'dog', 'fish'], 'rabbit']
      ],
      hard: [
        [
          'Which word uses ph for the /f/ sound?',
          ['elephant', 'rabbit', 'garden', 'window'],
          'elephant'
        ],
        ['Which word contains a silent k?', ['knee', 'kite', 'king', 'kick'], 'knee'],
        ['Which word has three syllables?', ['elephant', 'cat', 'rabbit', 'ship'], 'elephant'],
        ['Which suffix changes teach into a person who teaches?', ['er', 'ing', 'ed', 's'], 'er'],
        [
          'Which word uses tion for its final sound?',
          ['station', 'garden', 'window', 'rabbit'],
          'station'
        ]
      ]
    },
    science: {
      easy: [
        ['Which animal has feathers?', ['hen', 'cat', 'fish', 'dog'], 'hen'],
        ['What do plants need for light?', ['sun', 'rock', 'shoe', 'book'], 'sun'],
        ['Which body part helps us see?', ['eyes', 'ears', 'feet', 'hands'], 'eyes'],
        ['Which is a living thing?', ['tree', 'chair', 'cup', 'stone'], 'tree'],
        ['What do fish use to breathe underwater?', ['gills', 'wings', 'leaves', 'fur'], 'gills']
      ],
      medium: [
        ['Which is a source of renewable energy?', ['sunlight', 'coal', 'oil', 'gas'], 'sunlight'],
        ['What part of a plant takes in water?', ['roots', 'flowers', 'fruit', 'seeds'], 'roots'],
        [
          'What happens when water freezes?',
          ['It becomes ice', 'It becomes soil', 'It becomes metal', 'It disappears'],
          'It becomes ice'
        ],
        ['Which animal is a mammal?', ['dolphin', 'frog', 'lizard', 'salmon'], 'dolphin'],
        ['What is Earth orbiting?', ['the Sun', 'Mars', 'the Moon', 'Saturn'], 'the Sun']
      ],
      hard: [
        [
          'What force pulls objects toward Earth?',
          ['gravity', 'friction', 'magnetism', 'sound'],
          'gravity'
        ],
        [
          'What process changes liquid to gas?',
          ['evaporation', 'freezing', 'melting', 'condensation'],
          'evaporation'
        ],
        [
          'Which gas do plants take in for photosynthesis?',
          ['carbon dioxide', 'helium', 'hydrogen', 'neon'],
          'carbon dioxide'
        ],
        [
          'What transfers pollen between flowers?',
          ['pollination', 'evaporation', 'erosion', 'freezing'],
          'pollination'
        ],
        [
          'What is the natural home of a species called?',
          ['habitat', 'orbit', 'mixture', 'circuit'],
          'habitat'
        ]
      ]
    }
  };
  const rows = sets[c.topic]?.[level];
  if (!rows) throw Error('Choose a learning topic.');
  // Keep five foundational questions and add five level-specific challenges.
  return [...TOPICS[c.topic], ...rows].map(([prompt, choices, answer], i) => ({
    id: c.topic + '-' + level + '-' + i,
    input: 'choice',
    prompt,
    answer,
    options: choices.map((value) => ({ value, label: value })),
    hint: 'Read the question and compare each choice.'
  }));
}
