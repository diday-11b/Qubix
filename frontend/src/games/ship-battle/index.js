import { practiceName } from './questions.js?v=11';
import settings from './settings.js?v=11';
// Game identity, introduction and owning-game settings/engine registration.
export default Object.freeze({
  settings,
  practiceLabel: practiceName,
  gameplay: () => import('./play.js?v=11'),
  slug: 'ship-battle',
  title: 'Ship Battle',
  description: 'Read, listen, and guide your ship through a word challenge.',
  category: 'phonics',
  language: 'dual',
  thumbnail: '/assets/game-art/ship-battle-cover.webp',
  hero: '/src/games/ship-battle/assets/hero.svg',
  heroAlt: 'A rabbit captain sails past a tropical island, dolphin, fish, turtle and coral reef.',
  styles: '/src/games/ship-battle/styles.css',
  focuses: ['Build confidence', 'Learn at your pace', 'Celebrate discoveries'],
  steps: [
    'Open a learning question and try again if needed.',
    'A correct answer unlocks your cannon. Retries reduce attack strength.',
    'Defeat the enemy ship or finish ten rounds with more health.'
  ],
  introductionTitle: 'Ship Battle',
  introduction:
    'Answer a learning question to unlock an attack. Compete against the Enemy Ship Bot.',
  lead: 'Small discoveries. A big ocean of possibilities.'
});
