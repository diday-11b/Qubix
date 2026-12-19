// Client-preview availability is intentionally centralized here. Re-enable a
// game by adding its slug after its release gates have passed.
const approved = new Set([
 'ship-battle', 'alien-spelling',
 'balloon-pop-math-sprint'
]);

export function isAvailable(game) {
 return approved.has(game?.slug) && Boolean(game.settings) && typeof game.gameplay === 'function';
}
