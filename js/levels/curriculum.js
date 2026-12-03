// Cell code = elevation * 10 + tileType:
//   tileType: 0 = Floor, 1 = Rock Wall, 2 = Chasm Pit, 3 = Cyan Sensor,
//             4 = Golden Keycard, 5 = Laser Gate, 6 = Teleporter, 9 = Beacon Goal

export const CURRICULUM_LEVELS = [
  {
    id: 1,
    title: "Mission 1: First Steps",
    parBlocks: 4,
    allowLoop: false,
    allowFunction: false,
    allowConditional: false,
    allowRepeatUntil: false,
    hint: "Move forward 3 spaces onto the glowing green Beacon Pad, then execute Pulse Beacon.",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 9, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 2,
    title: "Mission 2: Canyon Turn",
    parBlocks: 7,
    allowLoop: false,
    allowFunction: false,
    allowConditional: false,
    allowRepeatUntil: false,
    hint: "You cannot run through or jump over the walls.",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 9, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 3,
    title: "Mission 3: Mesa Ascent",
    parBlocks: 4,
    allowLoop: false,
    allowFunction: false,
    allowConditional: false,
    allowRepeatUntil: false,
    hint: "Use Jump to climb onto elevated terraces (Z1 and Z2). Move Forward cannot climb cliffs!",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 29, 10, 0, 0, 0],
      [0, 10, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 4,
    title: "Mission 4: Dual Beacon Ridge",
    parBlocks: 10,
    allowLoop: false,
    allowFunction: false,
    allowConditional: false,
    allowRepeatUntil: false,
    hint: "Both Beacon Pads must be pulsed!",
    start: { x: 0, y: 4, dir: 1 },
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 10, 19, 0, 9],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 5,
    title: "Mission 5: Loop Corridor",
    parBlocks: 3,
    allowLoop: true,
    allowFunction: false,
    allowConditional: false,
    allowRepeatUntil: false,
    hint: "Repeat Loops are unlocked! Use a Repeat block around Move Forward. How many times should it repeat?",
    start: { x: 0, y: 2, dir: 1 },
    grid: [
      [1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 9, 0],
      [0, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 6,
    title: "Mission 6: Staircase Pattern",
    parBlocks: 5,
    allowLoop: true,
    allowFunction: false,
    allowConditional: false,
    allowRepeatUntil: false,
    hint: "Do you see a repeated pattern? Use the repeat block to repeat the pattern portion!",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 29, 0, 0],
      [0, 0, 20, 20, 0, 0],
      [0, 10, 10, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 7,
    title: "Mission 7: Function F1 Relay",
    parBlocks: 7,
    allowLoop: true,
    allowFunction: true,
    allowConditional: false,
    allowRepeatUntil: false,
    hint: "Function F1 is unlocked! Look for the pattern and add it to the function section. Then call the function in Main.",
    start: { x: 1, y: 4, dir: 1 },
    grid: [
      [2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 9, 2],
      [2, 2, 2, 9, 0, 2],
      [2, 2, 9, 0, 2, 2],
      [2, 0, 0, 2, 2, 2],
      [2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 8,
    title: "Mission 8: Sensor Maze",
    parBlocks: 6,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: false,
    hint: "IF Sensor is unlocked! Use the sensor checks to know when to turn the drone.",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2],
      [2, 3, 0, 0, 3, 2],
      [2, 0, 2, 2, 0, 2],
      [2, 0, 2, 2, 0, 2],
      [2, 0, 2, 2, 9, 2],
      [2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 9,
    title: "Mission 9: Keycard & Laser Gate",
    parBlocks: 11,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: false,
    hint: "The Crimson Laser Gate seals the northern chamber! Collect the keycard first!",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 9, 0, 0, 0, 0],
      [1, 5, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 4, 0],
      [0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 10,
    title: "Mission 10: Security Vault",
    parBlocks: 14,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: false,
    hint: "Two-stage Security Vault! Use all you have learned!",
    start: { x: 0, y: 4, dir: 1 },
    grid: [
      [2, 2, 2, 2, 2, 2],
      [2, 9, 5, 0, 0, 2],
      [2, 2, 2, 2, 0, 2],
      [2, 2, 4, 0, 3, 2],
      [0, 0, 0, 0, 0, 2],
      [2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 11,
    title: "Mission 11: Autonomous Cruise",
    parBlocks: 3,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Repeat Until is unlocked! Use repeat until to execute a command UNTIL a condition is reached.",
    start: { x: 0, y: 3, dir: 1 },
    grid: [
      [2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 9],
      [0, 0, 0, 0, 0, 0],
      [2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 12,
    title: "Mission 12: Quantum Relay",
    parBlocks: 9,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Step onto the Purple Quantum Teleporter pad to warp across the chasm to its paired pad (preserving your heading), then cruise to the Beacon!",
    start: { x: 0, y: 4, dir: 0 },
    grid: [
      [2, 2, 2, 0, 0, 9],
      [2, 2, 2, 6, 1, 0],
      [2, 2, 2, 2, 2, 2],
      [0, 6, 2, 2, 2, 2],
      [0, 0, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2]
    ]
  }
];

export const DIRECTIONS = [
  { name: "0 (NORTH)", dx: 0, dy: -1 },
  { name: "1 (EAST)", dx: 1, dy: 0 },
  { name: "2 (SOUTH)", dx: 0, dy: 1 },
  { name: "3 (WEST)", dx: -1, dy: 0 }
];

export const COMMAND_META = {
  FORWARD: { label: "Move Forward", color: "#3b82f6" },
  JUMP: { label: "Jump (Elev ±1)", color: "#06b6d4" },
  LEFT: { label: "Turn Left", color: "#8b5cf6" },
  RIGHT: { label: "Turn Right", color: "#8b5cf6" },
  PULSE: { label: "Pulse Beacon", color: "#10b981" },
  CALL_F1: { label: "Call Function F1", color: "#6366f1" },
  CALL_F2: { label: "Call Function F2", color: "#0ea5e9" }
};

export const SENSOR_LABELS = {
  ON_SENSOR: "On Cyan Sensor",
  PATH_BLOCKED: "Path Blocked Ahead",
  PATH_CLEAR: "Path Clear Ahead",
  HAS_KEYCARD: "Has Keycard"
};

export const UNTIL_LABELS = {
  AT_BEACON: "At Beacon Pad",
  PATH_BLOCKED: "Path Blocked Ahead",
  ON_SENSOR: "On Cyan Sensor",
  HAS_KEYCARD: "Has Keycard"
};