import { practiceName } from './questions.js?v=11';
import settings from './settings.js?v=11';
// Game identity, introduction and owning-game settings/engine registration.
export default Object.freeze({
  settings,
  practiceLabel: practiceName,
  gameplay: () => import('./play.js?v=11'),
  slug: 'claw-machine-toy-drop',
  title: 'Claw Machine Toy Drop',
  description: 'Guide the arcade claw to collect plush toys by matching sight words.',
  category: 'vocabulary',
  language: 'en',
  thumbnail: '/assets/game-art/claw-machine-toy-drop-cover.webp',
  hero: '/src/games/claw-machine-toy-drop/assets/thumbnail.svg?v=7',
  heroAlt: 'Claw Machine Toy Drop game illustration',
  styles: '/src/games/claw-machine-toy-drop/styles.css',
  focuses: ['Sight words', 'Picture matching', 'Read & retry'],
  steps: [
    'Answer the vocabulary question to unlock the claw.',
    'Move left or right and drop over a toy. A catch uses your actual aim.',
    'Collect the most toy points over ten rounds.'
  ],
  introductionTitle: 'Claw Machine Toy Drop',
  introduction:
    'Answer vocabulary questions, then aim the claw to catch toys against a Claw Machine Bot.',
  lead: 'A playful way to practice, discover, and grow.'
});
