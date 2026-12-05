/**
 * Level3.js
 * Level 3 configuration: zig-zag corridor encouraging Repeat x2 blocks.
 */
const Level3 = {
  id: 3,
  name: "Looping Corridor",
  cols: 7,
  rows: 6,
  start: { col: 0, row: 4, direction: "RIGHT" },
  goal: { col: 6, row: 1 },
  obstacles: [
    { col: 2, row: 4 },
    { col: 2, row: 3 },
    { col: 4, row: 2 },
    { col: 4, row: 1 },
    { col: 4, row: 0 }
  ]
};
