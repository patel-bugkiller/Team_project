# G0574: Rival Copy

**Genre:** Racing  
**Difficulty:** Medium  
**Core Mechanic:** Rival Copy (AI rival repeats the player's previous route)  
**Tech Stack:** HTML5, CSS3, Vanilla JavaScript, HTML5 Canvas (ES6 classes, zero external dependencies)

## Implementation Phases

### Phase 1: Project Foundation
- Modular project structure (`css/`, `js/engine/`, `js/entities/`, `js/game/`, `js/levels/`, `js/mechanics/`, `js/ui/`).
- Futuristic dark neon racing UI, `GameLoop` (`requestAnimationFrame` + delta-time), `Input` (WASD / Arrow keys), `Renderer`, `Collision`, `GameState` (`READY`, `RUNNING`, `RECORDING`, `REPLAYING`, `PAUSED`, `COMPLETED`, `LOST`), `LevelManager`, `HUD`, and `UIManager`.

### Phase 2: Core Rival-Copy Mechanics & Racing Gameplay
- Implemented `RouteRecorder` (`{ x, y, angle, time }` sampling) for Round 1 (`RECORDING`).
- Implemented `RouteReplay` (smooth time-based interpolation) for Round 2 (`REPLAYING`).
- Added barrier collision response, finish-zone detection, WIN (`COMPLETED`) / LOSE (`LOST`) states, and time-bonus scoring.

### Phase 3: Ghost Trail Visualization & Level 3
- Added dashed neon-pink route trail rendering in `Renderer.js` during Round 2.
- Added `Level3.js` (**Apex Gauntlet**) with tighter chicanes.

## How to Run Locally

1. Open `G0574-Rival-Copy/index.html` directly in any modern web browser (`file://`).
2. Press **Play** to start Round 1 (record your route), then beat your own **Rival Copy** in Round 2.
