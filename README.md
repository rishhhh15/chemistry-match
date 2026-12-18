# Chemistry Match (G0391)

Chemistry Match is a responsive 2D educational game about connecting chemical
elements with their symbols and properties. It uses vanilla JavaScript, HTML,
CSS, and the HTML5 Canvas. There are exactly two playable levels.

## How to play

Select **Start Game**, then choose a level. Choose two cards that belong
together:

- Match an element symbol with its element name.
- Match an element name with one of its listed properties.

Correct pairs are locked and add 100 points. Incorrect pairs can be deselected
and tried again. The HUD shows matched pairs, total pairs, and the active
level's score.

### Controls

- Click or tap Canvas cards to select them. Select a selected card again to
  deselect it.
- Use the Canvas buttons to pause, resume, retry, or return to the level menu.
- Press **Space** or **Escape** while playing to pause or resume. In the level
  selector, **Escape** returns to the main menu.
- Press **M** while playing or paused to return to level selection.
- Use the header **Sound On/Off** button to mute or unmute sound effects.

## Levels

### Level 1 — Training

Match three symbol/name and name/property pairs at your own pace. There is no
timer and no moving blockers. Match all three pairs to win; the completion
screen offers a retry or a path to Level 2.

### Level 2 — Challenge

Match three pairs before the 90-second countdown ends. Two blockers move along
bounded horizontal paths above the cards. The game checks overlap between a
20-by-20-pixel pointer interaction area and the blockers; collision detection
does not currently cause a penalty. Pause to stop the timer. Matching all
pairs wins, while reaching zero shows a time-up screen. Both result screens
offer retry and level-menu actions.

Retrying rebuilds the current board and resets its progress, score, and timer.
Level 1 remains untimed.

## Gameplay features

- A separate `ChemistryElements` database of 41 validated elements, including
  atomic masses in `u`, categories, properties, and educational descriptions.
  It supports lookup by atomic number, symbol, and name, plus full-list and
  randomized selections without replacement.
- Canvas-rendered symbol, element-name, and property cards with responsive
  layout, selection feedback, and correct/incorrect animations. Unmatched
  symbol cards show only the symbol and atomic number; the element name appears
  after a correct match. All cards are shuffled when a level starts or retries.
- Centralized game states, pointer and keyboard input, pause/resume, progress,
  scoring, level completion, and timeout handling.
- Lightweight moving blockers and AABB collision checks in Level 2 only.
- Subtle Canvas transitions and synthesized Web Audio effects for selection,
  matches, wins, and timeouts. Audio starts only after user interaction.
  Initialization or playback failures are reported, effects are disabled,
  and gameplay continues.

## Run locally

Open `index.html` in a modern browser. No packages, build step, or development
server are required.

If you prefer to serve the files over localhost, run a static server from this
directory, for example:

```text
python -m http.server 8000
```

Then open `http://localhost:8000`. The Canvas adjusts to the available size
and device pixel ratio.
