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

The standalone `cards.js` module creates and renders element-symbol and
element-property cards from the database. Its Canvas layout responds to card
count and available size, and supports normal, hovered, selected, and matched
visual states. The PLAYING screen accepts pointer selection of up to two
available cards, and clicking a selected card again deselects it. This phase
does not validate matches or award scores.

The engine currently provides menu, instructions, level selection, playing,
paused, level-complete, and game-over states. Chemistry matching, scoring,
moving blockers, and collision mechanics are not implemented yet.

## Run locally

Open `index.html` in a modern web browser. No dependencies, build step, or
development server are required.

The Canvas scales its backing resolution for the available size and device
pixel ratio. Start Game opens the two-level selector. Select a level to enter
the engine preview; use Space or Escape to pause/resume and M to return to
level selection. Canvas buttons also support pointer input.
