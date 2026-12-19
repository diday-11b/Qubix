import { practiceName } from '../shared/content/arithmetic.js?v=11';
import settings from './settings.js?v=11';
// Game identity, introduction and owning-game settings/engine registration.
export default Object.freeze({
  settings,
  practiceLabel: practiceName,
  gameplay: () => import('./play.js?v=11'),
  slug: 'balloon-pop-math-sprint',
  title: 'Balloon Pop Math Sprint',
  description: 'Solve math challenges, then pop matching number balloons with Math Bot.',
  category: 'math',
  language: 'en',
  thumbnail: '/assets/game-art/balloon-pop-math-sprint-cover.webp',
  hero: '/src/games/balloon-pop-math-sprint/assets/thumbnail.svg?v=7',
  heroAlt: 'Balloon Pop Math Sprint game illustration',
  styles: '/src/games/balloon-pop-math-sprint/styles.css',
  focuses: ['Addition', 'Number bonds', 'Quick sums'],
  steps: [
    'Choose the balloon with the correct answer.',
    'Take a gentle retry if needed. The thinking timer only affects bonus points.',
    'Finish ten questions and compare your score with Math Bot.'
  ],
  introductionTitle: 'Balloon Pop Math Sprint',
  introduction: 'Solve ten math questions and pop answer balloons against the Math Bot.',
  lead: 'A playful way to practice, discover, and grow.'
});
