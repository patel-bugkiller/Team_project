/**
 * Level2.js
 * Level 2 configuration: corner turn around obstacles.
 */
const Level2 = {
  id: 2,
  name: "Corner Turn",
  cols: 7,
  rows: 5,
  start: { col: 1, row: 3, direction: "RIGHT" },
  goal: { col: 5, row: 1 },
  obstacles: [
    { col: 3, row: 3 },
    { col: 3, row: 2 },
    { col: 4, row: 2 }
  ]
};
