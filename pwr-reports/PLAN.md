# Development plan: A small 2D arcade game

Exported by PWR from what was recorded for this project; nothing here is inferred. Requirement, milestone and task keys are the ones used in PWR.

## A small 2D arcade game: dodge falling asteroids with the arrow keys or by…

Plan version 1, approved on 2026-12-18; built on specification version 1.

### Summary

M1 is the playable first build: logic with tests, input, and the page with HUD and game over. M2 is an optional art pass with generated sprites.

- Stack: `browser_es_modules`
- Validation command: `node --test`

### Milestones

1. **M1** First build: playable dodge game: A complete playable run on desktop and phone: steer, dodge, score, speed-up, game over, Play again.
   - requirements: REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-007, REQ-008
   - tasks: t1, t2, t3, t4

### Tasks

1. **t1** Build the game logic module
   - milestone: M1; role: game_specialist; size: medium; requirements: REQ-001, REQ-002, REQ-003, REQ-004, REQ-005
   - Create src/game.js: pure state and step(dt, intent) with a seeded random generator. It covers ship movement and clamping, asteroid spawning and falling, circle collision, the score at 1 per second, the speed and spawn ramp with a cap, game over, and restart. No DOM access.
   - acceptance: tests/game.test.js, run with node --test, covers: seeded spawn off-screen above the top; asteroid on the ship gives state 'over'; a miss keeps state 'running'; 5 simulated seconds gives score 5; speed at 30 s is greater than at 0 s and never exceeds the cap after 10 minutes; score is frozen after game over; restart resets score, speed, asteroids and ship.
2. **t2** Build the input module
   - milestone: M1; role: engineer; size: small; requirements: REQ-001, REQ-006
   - Create src/input.js, which turns keyboard (arrows, A/D), mouse and touch (drag to follow the finger, tap the left/right half) into a left/right/target-x intent. Event sources are injectable so Node can test it.
   - acceptance: tests/input.test.js with node --test: ArrowLeft down gives intent -1 and up gives 0; ArrowRight gives +1; a tap at x < width/2 gives left and x > width/2 gives right; a drag to x sets the target x; the pointer release clears the intent.
3. **t3** Build the renderer and layout
   - milestone: M1; role: game_specialist; size: medium; requirements: REQ-006, REQ-008
   - Create src/render.js and src/layout.js. The layout fits the canvas to the window while keeping the aspect ratio (it must fit 390x844). The renderer draws a parallax starfield, a gradient-shaded glowing ship, rotating shaded asteroids, and the score HUD, using shapes only.
   - acceptance: tests/layout.test.js with node --test: for 390x844 and 1280x720 the canvas size fits inside the window with the aspect ratio kept. Reading render.js shows gradients used for the ship and asteroids, and a starfield layer that scrolls.
4. **t4** Assemble the page, game-over screen and QA hook
   - milestone: M1; role: engineer; size: medium; depends on: t1, t2, t3; requirements: REQ-005, REQ-006, REQ-007
   - Create index.html and src/main.js. The page has a viewport meta tag, a canvas with touch-action: none, and no scrolling or zoom. It runs the loop, draws a first frame on load, and shows a game-over overlay with the final score and a Play again button (min-height 44px; Enter/Space also restart). Expose window.__pwr_qa = () => ({score, level, state, speed}).
   - acceptance: tests/page.test.js with node --test reads index.html and asserts the viewport meta tag, touch-action: none, a Play again control with min-height of at least 44px, and no URL outside the project. It also asserts that the __pwr_qa function in main.js returns an object with score, level, state and speed. A scripted Node run of the game and input modules (hold left, wait for a hit, then restart) ends with state 'over' and then a fresh 'running' state with score 0.

### Risks

- Visual quality is not checked by automated QA
- Difficulty tuning may need a follow-up after you try it

### Technical decisions

- **TD-1** Game core API and fixed-step simulation: src/game.js exports createGame({seed}) returning a state, plus step(state, dt, intent) and restart(state). The world is a fixed logical 360x640 space. State is {state:'running'|'over', score, level, speed, time, ship:{x,y,r}, asteroids:[{x,y,r,vy,rot,spin}], rng}. Score is Math.floor(time), so 5 simulated seconds gives 5. Speed is min(cap, base + k*time). Spawn interval is derived from the same ramp. step() caps dt and sub-steps at 1/60, and does nothing once state is 'over'.
  - rationale: Fixed logical units make tests deterministic and keep the layout independent of the physical canvas. Deriving the score from time avoids drift. Frozen-after-over and cap behaviour are directly testable.
  - alternatives considered: Using pixel coordinates tied to the window size; Counting score with a separate accumulator; Variable-dt integration
- **TD-2** Seeded RNG stored inside the state: Use mulberry32, with its 32-bit state stored in state.rng and advanced by an exported function rand(state). main.js seeds it from Date.now(). Tests pass fixed seeds. Math.random is not used in src/game.js.
  - rationale: It gives reproducible spawn tests and a restart that is a pure function of the seed.
  - alternatives considered: Math.random; Injected RNG closure that can't be reset on restart
- **TD-3** Intent contract between input and game: src/input.js exports createInput({target, getWidth}), where target is an injectable event source with addEventListener. The returned object has read() giving {dir:-1|0|1, targetX:number|null}, where targetX is normalised to 0..1 of the canvas width, and dispose(). step() takes that intent. When targetX is not null the ship moves toward targetX*worldWidth at max ship speed. Otherwise dir moves it at ship speed. Keys are ArrowLeft/ArrowRight/a/d, with left and right together cancelling. A tap or pointerdown at x<width/2 gives dir -1 and x>width/2 gives +1. Dragging sets targetX. Pointerup, pointercancel and blur clear the intent. Pointer events are used for both mouse and touch. Enter and Space are not handled in input.js; main.js handles them for restart.
  - rationale: A single data shape lets t1, t2 and t4 be built in parallel and tested in Node with fake event targets. Normalised x removes any dependence on canvas scaling.
  - alternatives considered: Separate touch and mouse listeners; Input mutating game state directly
- **TD-4** Layout and renderer interfaces: src/layout.js exports computeLayout(winW, winH, worldW=360, worldH=640), returning {cssWidth, cssHeight, scale, dpr-agnostic}. It is the largest size that fits the window with the aspect ratio kept, using floor and never exceeding the window. src/render.js exports createRenderer(ctx, assets) with draw(state, time, layout) and takes no DOM access beyond the passed ctx. Drawing is done in world units via ctx.setTransform(scale*dpr,...). The starfield is 2-3 layers with positions derived from time (parallax) and is seeded deterministically. The ship and asteroids use radial and linear gradients and shadowBlur glow. The HUD is drawn on the canvas.
  - rationale: Layout is a pure function, so it is testable in Node. The renderer is a pure consumer of state and cannot affect simulation.
  - alternatives considered: CSS-only scaling; DOM HUD
- **TD-5** Page assembly, game-over overlay and QA hook: index.html holds a full-viewport body with overflow hidden, a viewport meta tag with user-scalable=no, a canvas with CSS touch-action:none, and a hidden DOM overlay containing the final score and a <button id="play-again"> with min-height:48px. All CSS is inline and the only script is <script type="module" src="src/main.js">. main.js uses relative imports, runs requestAnimationFrame with a clamped dt, and draws a first frame on load. Enter and Space restart while the state is 'over'. It defines window.__pwr_qa = () => ({score, level, state, speed}), where level is floor(time/10)+1. The function is also exported from a DOM-free function getQaSnapshot(game) in main.js or game.js, so Node can test its shape. main.js must be import-safe in Node: all DOM access is guarded behind typeof document !== 'undefined' or lives in an init() function.
  - rationale: The overlay is accessible, and a real button satisfies the 44px check. A guarded main.js lets tests/page.test.js import it in Node, and no external URLs appear anywhere.
  - alternatives considered: Drawing the button on the canvas; Top-level DOM access in main.js
- **TD-6** Testing approach: Tests use only node:test and node:assert/strict, with no dependencies. They sit in tests/*.test.js and are run by `node --test`. Simulation tests step at dt=1/60 for N seconds. Input tests use a fake EventTarget. The page test reads index.html as text and regex-checks it. It also scans every file in the project for http(s):// URLs, excluding the xmlns namespace and comments if any. The end-to-end test scripts game plus input: hold left until a hit, then restart.
  - rationale: It matches the pinned stack (node 22, no installs) and the acceptance criteria exactly.
  - alternatives considered: jsdom or Playwright (not installable); Vitest
- **TD-7** Optional sprite loader with vector fallback (M2): If M2 is built, add src/assets.js with loadAssets(urls, loadImage) returning {ship, asteroid, backdrop}, where each value is null on failure. The renderer draws a sprite only if it is non-null, otherwise the M1 vector shapes. Sprite paths are relative, under assets/generated/.
  - rationale: M1 needs nothing from this. The renderer should accept an assets object with null entries from the start so M2 adds no rewrite.
  - alternatives considered: Requiring sprites; Embedding base64 images

### Architecture

Plain ES modules with Canvas 2D and no dependencies. A pure, DOM-free game core (src/game.js) runs on a fixed timestep with a seeded RNG, and input, layout and render are separate modules. main.js is the only module that touches the DOM, and it wires them together and exposes window.__pwr_qa. All tests use node --test with no browser APIs.
