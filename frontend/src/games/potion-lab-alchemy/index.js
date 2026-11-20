import { practiceName } from './questions.js?v=11';
import settings from './settings.js?v=11';
// Game identity, introduction and owning-game settings/engine registration.
export default Object.freeze({
  settings,
  practiceLabel: practiceName,
  gameplay: () => import('./play.js?v=11'),
  slug: 'potion-lab-alchemy',
  title: 'Potion Lab Alchemy',
  description:
    'Mix colorful ingredients by matching science terms, animal habitats, and definitions.',
  category: 'matching',
  language: 'en',
  thumbnail: '/assets/game-art/potion-lab-alchemy-cover.webp',
  hero: '/src/games/potion-lab-alchemy/assets/thumbnail.svg?v=7',
  heroAlt: 'Potion Lab Alchemy game illustration',
  styles: '/src/games/potion-lab-alchemy/styles.css',
  focuses: ['Word meanings', 'Matching pairs', 'Science vocabulary'],
  steps: [
    'Answer the learning clue to unlock the recipe.',
    'Choose the required ingredients and mix your potion.',
    'Fix incorrect combinations and compare your score after ten recipes.'
  ],
  introductionTitle: 'Potion Lab Alchemy',
  introduction: 'Learn word meanings and mix ten recipes against the Wizard Bot.',
  lead: 'A playful way to practice, discover, and grow.'
});
