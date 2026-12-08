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
selected, correct, incorrect, and matched visual states. Its shared match
validator checks symbol/name and name/property pairs against the element
database, rejects duplicate or unavailable cards, and gives brief feedback.
Correct pairs become matched and unavailable; incorrect pairs can be deselected
and retried. Collision detection does not apply gameplay penalties.
Cards animate selection lift, match feedback, and a brief correct/incorrect
response; state changes use a subtle Canvas fade. Short synthesized Web Audio
tones signal selection, correct and incorrect matches, wins, and timeouts. The
header Sound On/Off control mutes effects, and audio is initialized only after
a user action. Audio failures are reported and disable effects without
interrupting gameplay.
Level 1 Training presents three pairs with both match types, tracks completed
pairs, and opens a completion screen when all three are correct. From there,
players can continue directly to Level 2 or return to level selection. It has no
time limit or moving blockers.
Level 2 has a dedicated challenge board and matching-progress display, with
two horizontally moving blockers on bounded tracks above the card grid.
In Level 2, the cursor/touch interaction uses a 20-by-20 AABB and collision checks
run against the blocker bounds each frame. `getBlockerBounds()`,
`getPlayerInteractionBounds()`, and `isPlayerCollidingWithBlocker()` expose the
current state. Detection has no penalty or gameplay effect. Level 2 has a
90-second countdown that starts when play begins, pauses with the game, and
resumes with the remaining time. Matching all three pairs completes the level;
reaching zero shows a time-up screen with retry and level-menu options. The
countdown changes to a warning color for its final 15 seconds.
Winning or losing a level opens a result screen with Retry and Level Menu
actions. Retry builds a fresh board and resets that level's score, progress, and
timer (Level 1 remains untimed).

The engine currently provides menu, instructions, level selection, playing,
paused, level-complete, and game-over states. Level 1 remains untimed. The HUD
shows matched pairs, total pairs, and the active level's points. Each unique
correct pair adds 100 points; Level 1 and Level 2 scores are tracked separately
and reset when that level is started again. Collision effects and score
penalties are not implemented.

## Run locally

Open `index.html` in a modern web browser. No dependencies, build step, or
development server are required.

The Canvas scales its backing resolution for the available size and device
pixel ratio. Start Game opens the two-level selector. Select a level to enter
the symbol/name/property matching screen; use Space or Escape to pause/resume
and M to return to level selection. Canvas buttons also support pointer input.
