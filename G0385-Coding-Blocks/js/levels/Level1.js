/**
 * Level1.js
 * Level 1 configuration: straight path to the goal.
 */
const Level1 = {
  id: 1,
  name: "First Steps",
  cols: 6,
  rows: 5,
  start: { col: 1, row: 2, direction: "RIGHT" },
  goal: { col: 4, row: 2 },
  obstacles: [
    { col: 2, row: 1 },
    { col: 3, row: 3 }
  ]
};
