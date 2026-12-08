# Chemistry Match

Chemistry Match (G0391) is a 2D educational game built with vanilla HTML, CSS,
JavaScript, and the HTML5 Canvas. The responsive main menu, chemistry-inspired
canvas artwork, two-level preview, and How to Play panel are connected to a
Canvas engine with centralized game states and keyboard/pointer controls.

The standalone `elements.js` database contains 41 validated chemical elements.
Use `ChemistryElements.getElementByAtomicNumber(number)`,
`getElementBySymbol(symbol)`, `getElementByName(name)`, `getAllElements()`, or
`getRandomElements(count)` to retrieve immutable element records. Atomic masses
are expressed in unified atomic mass units (`u`); random selections are made
without replacement.

The standalone `cards.js` module creates and renders element-symbol,
element-name, and element-property cards from the database. Its Canvas layout
responds to card count and available size, and supports normal, hovered,
selected, incorrect, and matched visual states. The PLAYING screen validates
symbol/name pairs against the element database: correct pairs become matched
and unavailable, while incorrect pairs can be deselected and retried. Property
matching, scoring, moving blockers, and collision mechanics are not implemented.

The engine currently provides menu, instructions, level selection, playing,
paused, level-complete, and game-over states. Property matching, scoring,
moving blockers, collision mechanics, and level progression are not implemented
yet.

## Run locally

Open `index.html` in a modern web browser. No dependencies, build step, or
development server are required.

The Canvas scales its backing resolution for the available size and device
pixel ratio. Start Game opens the two-level selector. Select a level to enter
the symbol/name matching screen; use Space or Escape to pause/resume and M to
return to level selection. Canvas buttons also support pointer input.
