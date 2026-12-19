# Alien Spelling Shuttle — original game artwork

Created 3 December 2026 with the built-in image-generation tool; converted to WebP with alpha retained. No new art/runtime dependency. These are independently rendered art sheets, never flattened screenshots of the game UI. Source PNGs and design/review evidence remain outside the repository in the Codex output/generated-images folders.

## Final prompt set

All prompts requested polished original 2.5D hand-painted children's game art with soft depth, warm highlights and recognizable subjects; no embedded UI, logos or labels.

1. pilots.webp — transparent 3x2 sprite atlas: green alien in ivory/coral right-facing shuttle; purple Alien Bot in navy/cyan right-facing shuttle; green waving pilot; happy green reaction; encouraging thoughtful green reaction; standing purple pilot. Glass cockpits, detailed fins/hulls, engine nozzles at left, independent native thruster effects.
2. pilots-blink.webp — edit of that original atlas, same grid/identity/pose/size/alpha; close only the standing green pilot's two eyes with natural curved eyelids. CSS blends the facial region during a brief idle blink. Preserve the original frame underneath.
3. hangar.webp — calm deep indigo/teal/lilac galaxy, golden ringed planet, turquoise world, crescent moon and an ivory/navy space-station hangar framing the edges; open central area; launch rails below; no characters, ships, controls or text.
4. space-props.webp — transparent 3x2 atlas: golden ringed planet, lavender crescent, cratered asteroid cluster, illuminated sculpted launch arch, orbital station with solar arrays, transparent teal/lilac nebula mist.
5. words-animals.webp — ivory 5x4 educational grid: CAT, DOG, FOX, BAT, RAT / COW, PIG, HEN, ANT, BEE / BEAR, LION, WOLF, FROG, DUCK / HORSE, SHEEP, TIGER, ZEBRA, MOUSE. Natural colors, friendly animals, no labels.
6. words-nature.webp — ivory 5x4 educational grid: RABBIT, TURTLE, MONKEY, DONKEY, PARROT / PENGUIN, DOLPHIN, GORILLA, GIRAFFE, ELEPHANT / ORANGE, BANANA, CHERRY, COCONUT, PINEAPPLE / STRAWBERRY, BLUEBERRY, WATERMELON, AVOCADO, PEACHES. Recognizable animals and fruit without faces/labels.
7. words-objects-space.webp — ivory 5x4 educational grid: BOOK, CHAIR, CLOCK, PHONE, SPOON / BRUSH, RULER, PLATE, SHOE, KNIFE / PLANET, ROCKET, SATELLITE, TELESCOPE, GALAXY / ASTRONAUT, CRESCENT, FULL MOON, FLYING SAUCER, SHOOTING STAR. Rounded table knife; unnumbered clock/ruler; no labels.

## Consumption and maintenance

- art.js maps all 60 existing bank words to unique sheet cells; tests reject missing picture coverage. Do not expose the old emoji picture strings as final rendered art.
- Each 1536x1024 sprite sheet has 3 columns/2 rows; each clue sheet has 5 columns/4 rows. Native CSS positions the correct cell. The planet clue masks a reviewed lower gutter that would otherwise reveal a neighboring cell.
- Both ship identities, engine layers, stars, props, gate and reactions remain separate DOM elements. Progress comes from the existing Round and MatchBot, never decorative animation.
- Do not reintroduce the rejected CSS disc-eyelid prototype. The matching generated blink frame is the shipped solution.
- No external artwork license was removed or changed. Existing shared Qubix font/icon licenses remain intact.
