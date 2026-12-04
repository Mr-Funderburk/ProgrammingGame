// Cell code = elevation * 10 + tileType:
//   tileType: 0 = Floor, 1 = Rock Wall, 2 = Chasm Pit, 3 = Cyan Sensor,
//             4 = Golden Keycard, 5 = Laser Gate, 6 = Teleporter, 9 = Beacon Goal

export const CURRICULUM_LEVELS = [
  // =========================================================================
  // TIER 1: INTRODUCTORY (MISSIONS 1-10) — GRADUAL MECHANIC RELEASE & GUIDED HINTS
  // =========================================================================
  {
    id: 1,
    title: "Mission 1: First Flight",
    parBlocks: 4,
    allowLoop: false,
    allowFunction: false,
    allowConditional: false,
    allowRepeatUntil: false,
    hint: "Use Move Forward 3 times to reach the glowing green Beacon Pad, then add Pulse Beacon to activate it.",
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
    parBlocks: 6,
    allowLoop: false,
    allowFunction: false,
    allowConditional: false,
    allowRepeatUntil: false,
    hint: "Turn Left and Turn Right rotate your drone in place. Steer around the rock walls to reach the Beacon Pad.",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 1, 1, 0, 0, 0],
      [0, 0, 0, 9, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 0, 0, 0],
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
    hint: "Jump is needed to climb ±1 elevation terraces (Z0 → Z1 → Z2). Move Forward only works on flat terrain!",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 29, 10, 0, 0, 0],
      [0, 20, 1, 0, 0, 0],
      [0, 10, 1, 0, 0, 0],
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
    hint: "Multiple Beacons! Climb onto the Z1 terrace to pulse the first Beacon, then Jump back down to Z0 for the second.",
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
    hint: "Repeat Loops are unlocked! Put Move Forward inside a Repeat Loop instead of adding five separate blocks.",
    start: { x: 0, y: 2, dir: 1 },
    grid: [
      [1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 9],
      [0, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 6,
    title: "Mission 6: Staircase Climb",
    parBlocks: 6,
    allowLoop: true,
    allowFunction: false,
    allowConditional: false,
    allowRepeatUntil: false,
    hint: "Spot the repeating stair pattern! Wrap Jump, Turn Right, Move Forward, Turn Left inside a Repeat Loop.",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 20, 29, 0, 0],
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
    hint: "Function F1 is unlocked! Click 'Edit F1', build the repeating L-step + Pulse pattern, then call F1 from a Repeat Loop in Main.",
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
    title: "Mission 8: Dual Subroutine",
    parBlocks: 9,
    allowLoop: true,
    allowFunction: true,
    allowConditional: false,
    allowRepeatUntil: false,
    hint: "Function F2 is ready too! Store the 3-step dash + Pulse in F1, and use F2 to call F1 and turn at the corners.",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2],
      [2, 9, 0, 0, 9, 2],
      [2, 0, 2, 2, 0, 2],
      [2, 0, 2, 2, 0, 2],
      [2, 0, 2, 2, 9, 2],
      [2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 9,
    title: "Mission 9: Sensor Signal",
    parBlocks: 6,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: false,
    hint: "IF Sensor is unlocked! Put Move Forward + IF On Cyan Sensor (Turn Right) inside F1, then repeat Call F1 in Main.",
    start: { x: 1, y: 5, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2],
      [2, 3, 0, 0, 3, 2],
      [2, 0, 2, 2, 0, 2],
      [2, 0, 2, 2, 0, 2],
      [2, 0, 2, 2, 9, 2],
      [2, 0, 2, 2, 2, 2]
    ]
  },
  {
    id: 10,
    title: "Mission 10: Keycard & Cruise",
    parBlocks: 6,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Grab the Golden Keycard to unlock the Laser Gate, then use Repeat Until (At Beacon Pad) to cruise straight to the target!",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [1, 4, 5, 0, 9, 1],
      [1, 0, 1, 1, 1, 1],
      [1, 0, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1]
    ]
  },

  // =========================================================================
  // TIER 2: MEDIUM (MISSIONS 11-20) — EFFICIENCY & PAR CHALLENGES (GENERIC HINTS)
  // =========================================================================
  {
    id: 11,
    title: "Mission 11: Twin Ridge",
    parBlocks: 8,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Notice the identical ridge segments—factoring one full cycle into a reusable function will save plenty of blocks.",
    start: { x: 0, y: 4, dir: 1 },
    grid: [
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 19, 0],
      [0, 0, 0, 19, 0, 10, 0],
      [0, 19, 0, 10, 0, 0, 0],
      [0, 10, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 12,
    title: "Mission 12: Quantum Crossing",
    parBlocks: 6,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Purple Quantum Teleporters warp you across the chasm while keeping your heading. Think about how both lanes behave.",
    start: { x: 1, y: 5, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2],
      [2, 6, 2, 2, 9, 2],
      [2, 9, 2, 2, 0, 2],
      [2, 0, 2, 2, 6, 2],
      [2, 0, 2, 2, 2, 2]
    ]
  },
  {
    id: 13,
    title: "Mission 13: Perimeter Patrol",
    parBlocks: 6,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Four sides, four corners—one compact routine repeated around the perimeter beats writing every side by hand.",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 9, 0, 0, 9, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 9, 0, 0, 9, 0],
      [0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 14,
    title: "Mission 14: Sensor Zigzag",
    parBlocks: 8,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Combine two different sensor checks inside a subroutine so one loop handles both kinds of corners.",
    start: { x: 1, y: 5, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 0, 0, 9, 2],
      [2, 1, 2, 0, 2, 2, 2],
      [2, 0, 0, 3, 2, 2, 2],
      [2, 0, 2, 2, 2, 2, 2],
      [2, 0, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 15,
    title: "Mission 15: Vault Key Loop",
    parBlocks: 6,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Look closely at the symmetry between the keycard leg, the gate crossing, and the final approach.",
    start: { x: 1, y: 4, dir: 0 },
    grid: [
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [1, 4, 5, 0, 1, 1],
      [1, 0, 1, 0, 1, 1],
      [1, 0, 1, 9, 1, 1],
      [1, 1, 1, 1, 1, 1]
    ]
  },
  {
    id: 16,
    title: "Mission 16: Portal Relay",
    parBlocks: 6,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Both halves of the trip share the same search-and-pulse structure once you cross the portal.",
    start: { x: 1, y: 5, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2],
      [2, 6, 2, 2, 2, 2, 2],
      [2, 9, 2, 2, 2, 9, 2],
      [2, 0, 2, 2, 2, 0, 2],
      [2, 0, 2, 2, 2, 6, 2],
      [2, 2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 17,
    title: "Mission 17: Wave Quarry",
    parBlocks: 5,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Jump works for stepping both down and up by one level. Watch the rhythm of elevations across the bridge.",
    start: { x: 0, y: 3, dir: 1 },
    grid: [
      [2, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2],
      [20, 10, 9, 10, 29, 10, 9],
      [2, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 18,
    title: "Mission 18: Blind Corridor",
    parBlocks: 7,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Even when corridor lengths vary, a simple wall-sensing rule can steer every corner automatically.",
    start: { x: 1, y: 5, dir: 0 },
    grid: [
      [1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 0, 1, 1],
      [1, 0, 1, 1, 0, 1, 1],
      [1, 0, 1, 9, 0, 1, 1],
      [1, 0, 1, 1, 0, 1, 1],
      [1, 0, 1, 0, 0, 1, 1],
      [1, 1, 1, 1, 1, 1, 1]
    ]
  },
  {
    id: 19,
    title: "Mission 19: Toggle Caution",
    parBlocks: 9,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Pulsing an active Beacon turns it back off! Plan which pass activates the shared Beacon so it stays lit at the end.",
    start: { x: 0, y: 3, dir: 1 },
    grid: [
      [1, 1, 1, 1, 1, 1],
      [1, 1, 9, 1, 1, 1],
      [1, 1, 5, 1, 1, 1],
      [0, 0, 9, 0, 4, 1],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1]
    ]
  },
  {
    id: 20,
    title: "Mission 20: Dual Gate Relay",
    parBlocks: 9,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Secure the keycard first, then look for a shared wing routine so you don't repeat the same commands twice.",
    start: { x: 3, y: 5, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2, 2],
      [2, 9, 2, 2, 2, 9, 2],
      [2, 5, 2, 2, 2, 5, 2],
      [2, 0, 0, 4, 0, 0, 2],
      [2, 2, 2, 0, 2, 2, 2],
      [2, 2, 2, 0, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2]
    ]
  },

  // =========================================================================
  // TIER 3: HARD (MISSIONS 21-30) — SEQUENCING & ALGORITHMIC PUZZLES (GENERIC HINTS)
  // =========================================================================
  {
    id: 21,
    title: "Mission 21: Spiral Gauntlet",
    parBlocks: 9,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Let path sensors drive the inward spiral so your code doesn't have to count every shrinking edge.",
    start: { x: 0, y: 6, dir: 0 },
    grid: [
      [0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 1, 0, 0, 0, 1, 0],
      [0, 1, 0, 9, 0, 1, 0],
      [0, 1, 0, 1, 0, 1, 0],
      [0, 1, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 0, 0]
    ]
  },
  {
    id: 22,
    title: "Mission 22: Precision Warp",
    parBlocks: 8,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Teleporters preserve your heading—check which side of the landing pad is safe before deciding how to enter the portal.",
    start: { x: 0, y: 5, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2, 2],
      [2, 0, 0, 0, 2, 2, 2],
      [2, 0, 2, 0, 2, 2, 2],
      [2, 2, 6, 0, 2, 2, 2],
      [9, 5, 4, 6, 2, 2, 2],
      [0, 0, 0, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 23,
    title: "Mission 23: Switchback Peaks",
    parBlocks: 10,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Map out a legal ±1 elevation path across all three peaks before optimizing repeated climbs and descents.",
    start: { x: 0, y: 5, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2, 2],
      [2, 29, 20, 19, 2, 2, 2],
      [2, 10, 2, 0, 2, 2, 2],
      [2, 0, 10, 10, 20, 29, 2],
      [2, 0, 2, 2, 2, 10, 2],
      [0, 0, 2, 2, 2, 9, 2],
      [2, 2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 24,
    title: "Mission 24: Keycard State Routing",
    parBlocks: 9,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "You can pass the same sensor pad twice and behave differently once you hold the Golden Keycard.",
    start: { x: 1, y: 6, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 9, 2, 2],
      [2, 2, 2, 2, 2, 5, 2, 2],
      [2, 0, 0, 3, 0, 0, 2, 2],
      [2, 2, 2, 0, 2, 2, 2, 2],
      [2, 2, 2, 4, 2, 2, 2, 2],
      [2, 0, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 25,
    title: "Mission 25: Double-Cross Beacons",
    parBlocks: 10,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "The central intersection Beacon must be crossed twice—sequence your pulses carefully so every Beacon ends up lit.",
    start: { x: 1, y: 5, dir: 0 },
    grid: [
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 9, 1, 1, 1],
      [1, 1, 1, 5, 1, 1, 1],
      [1, 9, 0, 9, 0, 4, 1],
      [1, 1, 1, 0, 1, 1, 1],
      [1, 0, 0, 0, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1]
    ]
  },
  {
    id: 26,
    title: "Mission 26: Twin Subroutines",
    parBlocks: 9,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Try splitting the work into two layered subroutines: one that conquers an island and one that transitions to the next.",
    start: { x: 0, y: 6, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 19, 2],
      [2, 2, 2, 2, 2, 0, 10, 2],
      [2, 2, 2, 2, 19, 10, 2, 2],
      [2, 2, 2, 0, 10, 2, 2, 2],
      [2, 2, 19, 10, 2, 2, 2, 2],
      [0, 0, 10, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 27,
    title: "Mission 27: Portal Elevation Lock",
    parBlocks: 10,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "A 2-level cliff blocks direct climbing from Z0 to Z2—look for an indirect entry and a safe ±1 step-down exit.",
    start: { x: 1, y: 5, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2, 2],
      [2, 20, 26, 20, 29, 2, 2],
      [2, 20, 20, 20, 19, 2, 2],
      [2, 2, 2, 2, 9, 2, 2],
      [2, 6, 0, 0, 2, 2, 2],
      [2, 0, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 28,
    title: "Mission 28: Sensor Labyrinth",
    parBlocks: 9,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Walls and cyan sensors carry distinct steering rules—let a single sensor-driven loop thread the entire maze.",
    start: { x: 1, y: 6, dir: 0 },
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 3, 0, 0, 9, 1],
      [1, 0, 1, 0, 1, 1, 1, 1],
      [1, 3, 1, 0, 3, 0, 3, 1],
      [1, 0, 1, 1, 1, 1, 0, 1],
      [1, 0, 1, 9, 0, 0, 3, 1],
      [1, 0, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1]
    ]
  },
  {
    id: 29,
    title: "Mission 29: Citadel Lock",
    parBlocks: 12,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Plan the full sequence in phases: secure the keycard on the terrace, unlock the portal wing, and activate every beacon.",
    start: { x: 1, y: 6, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2, 2, 2],
      [2, 10, 16, 2, 2, 19, 19, 2],
      [2, 15, 2, 2, 2, 10, 2, 2],
      [2, 10, 10, 10, 14, 16, 2, 2],
      [2, 0, 2, 2, 2, 2, 2, 2],
      [2, 0, 2, 2, 2, 2, 2, 2],
      [2, 0, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2, 2]
    ]
  },
  {
    id: 30,
    title: "Mission 30: Grand Master Circuit",
    parBlocks: 12,
    allowLoop: true,
    allowFunction: true,
    allowConditional: true,
    allowRepeatUntil: true,
    hint: "Everything comes together here—use sensors, elevation jumps, keycards, portal heading, and subroutines in clean sequence.",
    start: { x: 1, y: 6, dir: 0 },
    grid: [
      [2, 2, 2, 2, 2, 2, 2, 2],
      [2, 29, 20, 10, 9, 2, 2, 2],
      [2, 2, 2, 2, 10, 20, 29, 2],
      [2, 4, 5, 6, 2, 10, 2, 2],
      [2, 3, 2, 2, 2, 6, 2, 2],
      [2, 0, 2, 2, 2, 9, 2, 2],
      [2, 0, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2, 2]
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
  AT_BEACON: "On Beacon Pad",
  ON_SENSOR: "On Cyan Sensor",
  PATH_BLOCKED: "Path Blocked Ahead",
  PATH_CLEAR: "Path Clear Ahead",
  PATH_LEFT: "Path Available Left",
  PATH_RIGHT: "Path Available Right",
  HAS_KEYCARD: "Has Keycard"
};

export const UNTIL_LABELS = {
  AT_BEACON: "At Beacon Pad",
  PATH_BLOCKED: "Path Blocked Ahead",
  ON_SENSOR: "On Cyan Sensor",
  HAS_KEYCARD: "Has Keycard"
};
