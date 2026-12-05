# G0385: Coding Blocks

**Genre:** Educational Puzzle  
**Difficulty:** Easy  
**Tech Stack:** HTML5, CSS3, Vanilla JavaScript, HTML5 Canvas (zero external dependencies)

## Overview

Coding Blocks is a 2D educational puzzle game where players arrange programming logic blocks to control a robot inside a grid-based 2D arena and guide it to its destination.

## Implementation Phases

### Phase 1: Project Foundation
- Created the modular folder structure (`css/`, `js/engine/`, `js/entities/`, `js/game/`, `js/levels/`, `js/ui/`).
- Built the responsive educational puzzle-game UI (`CODING BLOCKS` title, HUD for Level/Score/Timer, Play/Restart buttons, Level Selection, Instructions, and Logic Blocks palette).
- Implemented the HTML5 Canvas `Renderer`, `Input`, `Collision`, `GameState`, `LevelManager`, `HUD`, `UIManager`, and `requestAnimationFrame` delta-time loop in `Game.js`.

### Phase 2: Core Gameplay Mechanics
- Made **Logic Blocks** interactive (`Move Forward`, `Turn Left`, `Turn Right`, `Repeat ×2 (Next)`) with click-to-add, individual removal (`×`), and **Clear** support.
- Added `getNextPosition()`, `moveForward()`, `turnLeft()`, and `turnRight()` to `Robot.js`.
- Implemented step-by-step program compilation and execution in `Game.js`, including bounds/obstacle collision handling, goal detection, and efficiency-based scoring.

### Phase 3: Polish, Drag-and-Drop & Level 3
- Added smooth position and rotation interpolation (`visualCol`, `visualRow`, `visualAngle`) in `Robot.js`.
- Added HTML5 drag-and-drop support to drag blocks from the palette into the **Program Sequence** tray and reorder blocks within the tray.
- Created `Level3.js` (**Looping Corridor**) and registered it in `LevelManager.js` and `index.html`.

### Phase 4: Level Progression & Completion Flow
- Added a **Next Level** button that appears upon completing a level when another level is available.
- Added a final completion message displaying the player's total score after finishing all levels.

### Phase 5: Web Audio Sound Effects
- Created `js/engine/Sound.js` using the browser's built-in Web Audio API (no external audio files).
- Wired synthesized sound effects for block clicks, robot steps, turns, collisions, and level completion.

### Phase 6: Mute Toggle & High-Score Persistence
- Added a **Sound: On / Off** toggle button in the top bar.
- Persisted the player's best score in `localStorage` (`coding_blocks_best_score`).

## How to Run Locally

1. Navigate to the `G0385-Coding-Blocks/` folder.
2. Double-click `index.html` to open it directly in any modern web browser (Chrome, Edge, Firefox, Safari).
3. No build step or local server is required.
