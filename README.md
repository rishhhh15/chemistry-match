# Chemistry Match

Chemistry Match (G0391) is a 2D educational game built with vanilla HTML, CSS,
JavaScript, and the HTML5 Canvas. The responsive main menu, chemistry-inspired
canvas artwork, two-level preview, and How to Play panel are connected to a
Canvas engine with centralized game states and keyboard/pointer controls.

The engine currently provides menu, instructions, level selection, playing,
paused, level-complete, and game-over states. Playing renders a placeholder
screen only; chemistry matching, moving blockers, and collision mechanics are
not implemented yet.

## Run locally

Open `index.html` in a modern web browser. No dependencies, build step, or
development server are required.

The Canvas scales its backing resolution for the available size and device
pixel ratio. Start Game opens the two-level selector. Select a level to enter
the engine preview; use Space or Escape to pause/resume and M to return to
level selection. Canvas buttons also support pointer input.
