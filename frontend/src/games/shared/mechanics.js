export function catchToy(position, toys, radius = 9) {
  if (!Number.isFinite(position) || position < 0 || position > 100) return null;
  return toys.find((toy) => Math.abs(toy.x - position) <= radius) || null;
}
export function recipeMatches(selected, required) {
  return (
    selected.length === required.length &&
    new Set(selected).size === selected.length &&
    required.every((value) => selected.includes(value))
  );
}
export function efficientPoints(base, attempts = 1, mistakes = 0) {
  return Math.max(4, base - 2 * (Math.max(1, attempts) - 1) - 2 * mistakes);
}
