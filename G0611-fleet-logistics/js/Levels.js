/**
 * Level definitions for Fleet Logistics (G0611).
 * Structured as data objects for clean Phase 4+ / Level 2 extensibility.
 */
const LEVELS = [
  {
    level: 1,
    title: "LEVEL 01 // TRAINING MISSION",
    briefing:
      "Complete 3 supply deliveries to any island outposts. Select an available ship, preview the fuel cost by hovering over an island, and deploy your fleet before fuel reserves are exhausted.",
    startingFuel: 100,
    requiredDeliveries: 3,
    fuelRate: 60,
    deliveryScore: 100,
    timeLimit: null,
    blockers: [],
    islands: [
      { nx: 0.2, ny: 0.28, radius: 46, name: "ALPHA" },
      { nx: 0.52, ny: 0.48, radius: 58, name: "HUB-01" },
      { nx: 0.78, ny: 0.26, radius: 40, name: "BRAVO" },
      { nx: 0.72, ny: 0.74, radius: 50, name: "CHARLIE" },
    ],
    ships: [
      { id: "FL-01", nx: 0.16, ny: 0.68, heading: -0.35, color: "#38bdf8" },
      { id: "FL-02", nx: 0.34, ny: 0.62, heading: 0.15, color: "#34d399" },
      { id: "FL-03", nx: 0.6, ny: 0.32, heading: 0.55, color: "#f59e0b" },
      { id: "FL-04", nx: 0.84, ny: 0.56, heading: -2.4, color: "#38bdf8" },
    ],
  },
  {
    level: 2,
    title: "LEVEL 02 // COUNTDOWN CHALLENGE",
    briefing:
      "Complete 4 supply deliveries before the 45-second timer expires. Avoid moving patrol blockers—ships colliding with a blocker are disabled.",
    startingFuel: 100,
    requiredDeliveries: 4,
    fuelRate: 60,
    deliveryScore: 150,
    timeLimit: 45,
    blockers: [
      { ax: 0.32, ay: 0.22, bx: 0.32, by: 0.78, speed: 0.75, nr: 0.036, phase: 0 },
      { ax: 0.64, ay: 0.76, bx: 0.64, by: 0.22, speed: 0.9, nr: 0.036, phase: 1.4 },
    ],
    islands: [
      { nx: 0.15, ny: 0.24, radius: 42, name: "ALPHA" },
      { nx: 0.48, ny: 0.5, radius: 52, name: "HUB-01" },
      { nx: 0.82, ny: 0.22, radius: 40, name: "BRAVO" },
      { nx: 0.8, ny: 0.76, radius: 46, name: "CHARLIE" },
    ],
    ships: [
      { id: "FL-01", nx: 0.12, ny: 0.76, heading: -0.4, color: "#38bdf8" },
      { id: "FL-02", nx: 0.24, ny: 0.52, heading: 0.1, color: "#34d399" },
      { id: "FL-03", nx: 0.5, ny: 0.2, heading: 0.6, color: "#f59e0b" },
      { id: "FL-04", nx: 0.9, ny: 0.5, heading: -2.8, color: "#38bdf8" },
    ],
  },
];
