# Product requirements: A small 2D arcade game

Exported by PWR from what was recorded for this project; nothing here is inferred. Requirement, milestone and task keys are the ones used in PWR.

## A small 2D arcade game: dodge falling asteroids with the arrow keys or by…

Specification version 1, approved on 2026-12-18.

### Objective

An original one-screen 2D arcade game, 'Rock Dodger', where the player steers a ship left and right to dodge falling asteroids. Score rises every second survived, the game speeds up slowly, and a game-over screen offers Play again. Playable in a browser on desktop and phone.

### Audience

Casual players on desktop or phone who want a quick arcade game.

### Functional requirements

- **REQ-001** Steer the ship (must): The player's ship moves horizontally along the bottom of the screen with the arrow keys (A/D too), by dragging, or by tapping the left/right half of the screen (touch and mouse).
  - acceptance: A Node test feeding 'left' and 'right' intents moves the ship x in the matching direction and clamps it to the screen edges
  - acceptance: A Node test maps keydown/keyup, pointer drag and left/right-half taps to intents
- **REQ-002** Falling asteroids and collision (must): Asteroids spawn above the screen at random x positions and fall; touching the ship ends the run.
  - acceptance: A seeded Node test shows asteroids spawn off-screen and move down each step
  - acceptance: A Node test places an asteroid on the ship and the state becomes game over; a miss leaves it running
- **REQ-003** Score per second (must): The score increases by 1 for every second survived and is shown on screen.
  - acceptance: A Node test stepping 5 simulated seconds gives score 5
  - acceptance: Score does not change after game over
- **REQ-004** Gradual speed-up (must): Asteroid fall speed and spawn rate rise slowly over time up to a cap.
  - acceptance: A Node test shows speed at 30 s is greater than at 0 s
  - acceptance: A Node test shows speed never exceeds the cap after 10 simulated minutes
- **REQ-005** Game over and Play again (must): On game over a screen shows the final score and a Play again button (at least 44 px tall, Enter/Space also work) that starts a fresh run.
  - acceptance: A Node test restarting after game over resets score, speed, asteroids and ship position
  - acceptance: index.html contains a Play again control with min-height of at least 44px

### Non-functional requirements

- **REQ-006** Phone-ready one-screen page (must): The game fits one screen, is playable on a 390x844 phone, and the page does not scroll or zoom while playing.
  - acceptance: index.html has a viewport meta tag and the canvas has touch-action: none
  - acceptance: A Node test of the layout function gives a canvas that fits within 390x844 with the aspect ratio kept
- **REQ-007** Browser delivery and QA hook (must): Static bundle with no dependencies or external requests; draws a first frame on load and exposes window.__pwr_qa.
  - acceptance: index.html defines window.__pwr_qa returning {score, level, state, speed}, and a Node test asserts the returned shape
  - acceptance: No file references a URL outside the project
  - acceptance: node --test passes
- **REQ-008** Original look with shaded shapes (should): Simple vector shapes, shaded and glowing, on a starfield; original art.
  - acceptance: The renderer draws the ship and asteroids with gradients and a parallax starfield (checked by reading the code)
- **REQ-009** Generated sprite art pass (could): Optional sprites for the ship, asteroids and a backdrop, generated with the image tool, with the drawn shapes as fallback.
  - acceptance: Files exist under assets/generated/ and are loaded by relative URL
  - acceptance: If a file is missing the game still draws with the vector fallback (Node test of the loader fallback)

### Constraints

- No network at build or test time; no libraries
- Browser Canvas 2D with plain ES modules

### Assumptions

- Browser Canvas 2D, no engine
- One hit ends the run
- Score is 1 point per second
- Endless single screen, no levels
- Name 'Rock Dodger' is a working title

### Out of scope

- Sound
- Multiple levels
- High-score saving
- Accounts or online features

### Risks

- Appearance cannot be verified by automated QA; the customer must judge it in the preview
- Generated art may be refused by the provider's safety system; the fallback covers this
