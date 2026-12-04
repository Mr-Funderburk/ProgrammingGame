import { DIRECTIONS, SENSOR_LABELS, UNTIL_LABELS } from "../levels/curriculum.js";
import { playSfx } from "../utils/audio.js";

export function parseCellCode(code) {
  const num = Number(code) || 0;
  return {
    h: Math.floor(num / 10),
    t: num % 10
  };
}

export function createSimulationState() {
  return {
    gridSize: 6,
    boardGrid: [],
    activatedGoals: new Set(),
    hasKeycard: false,
    stepsExecuted: 0,
    activeStackLabel: "IDLE",
    execSpeed: 1,
    rover: {
      x: 0,
      y: 0,
      z: 0,
      dir: 0,
      visualX: 0,
      visualY: 0,
      visualZ: 0,
      activeTween: null,
      bumpTime: 0,
      pulseTime: 0
    }
  };
}

export function resetSimState(sim, level) {
  sim.gridSize = level.grid.length;
  sim.boardGrid = level.grid.map((row) => row.map((code) => parseCellCode(code)));
  sim.activatedGoals.clear();
  sim.hasKeycard = false;
  sim.stepsExecuted = 0;
  sim.activeStackLabel = "IDLE";

  const startCell = sim.boardGrid[level.start.y][level.start.x];
  sim.rover.x = level.start.x;
  sim.rover.y = level.start.y;
  sim.rover.z = startCell ? startCell.h : 0;
  sim.rover.dir = level.start.dir;
  sim.rover.visualX = sim.rover.x;
  sim.rover.visualY = sim.rover.y;
  sim.rover.visualZ = sim.rover.z;
  sim.rover.activeTween = null;
  sim.rover.bumpTime = 0;
  sim.rover.pulseTime = 0;

  if (startCell && startCell.t === 4) {
    sim.hasKeycard = true;
    startCell.t = 0;
  }
}

export function updateRoverTween(rover, timestamp) {
  if (!rover.activeTween) return;
  const tw = rover.activeTween;
  const t = Math.min(1, (timestamp - tw.startTime) / tw.duration);
  const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  rover.visualX = tw.fromX + (tw.toX - tw.fromX) * ease;
  rover.visualY = tw.fromY + (tw.toY - tw.fromY) * ease;
  const arc = tw.isJump ? Math.sin(t * Math.PI) * 0.65 : 0;
  rover.visualZ = tw.fromZ + (tw.toZ - tw.fromZ) * ease + arc;
  if (t >= 1) {
    rover.visualX = tw.toX;
    rover.visualY = tw.toY;
    rover.visualZ = tw.toZ;
    rover.activeTween = null;
  }
}

export function checkWinCondition(sim) {
  let totalGoals = 0;
  for (let y = 0; y < sim.gridSize; y++) {
    for (let x = 0; x < sim.gridSize; x++) {
      if (sim.boardGrid[y][x].t === 9) {
        totalGoals++;
        if (!sim.activatedGoals.has(`${x},${y}`)) return false;
      }
    }
  }
  return totalGoals > 0;
}

function isDirectionBlocked(sim, dir) {
  const { rover, boardGrid, gridSize, hasKeycard } = sim;
  const vec = DIRECTIONS[dir];
  const nx = rover.x + vec.dx;
  const ny = rover.y + vec.dy;
  const inBounds = nx >= 0 && nx < gridSize && ny >= 0 && ny < gridSize;
  if (!inBounds) return true;

  const targetCell = boardGrid[ny][nx];
  return (
    targetCell.t === 1 ||
    targetCell.t === 2 ||
    (targetCell.t === 5 && !hasKeycard) ||
    targetCell.h !== rover.z
  );
}

function evaluateCondition(sim, sensorType) {
  const { rover, boardGrid, hasKeycard } = sim;
  const curCell = boardGrid[rover.y] && boardGrid[rover.y][rover.x];

  if (sensorType === "ON_SENSOR") return Boolean(curCell && curCell.t === 3);
  if (sensorType === "PATH_BLOCKED") return isDirectionBlocked(sim, rover.dir);
  if (sensorType === "PATH_CLEAR") return !isDirectionBlocked(sim, rover.dir);
  if (sensorType === "PATH_LEFT") return !isDirectionBlocked(sim, (rover.dir + 3) % 4);
  if (sensorType === "PATH_RIGHT") return !isDirectionBlocked(sim, (rover.dir + 1) % 4);
  if (sensorType === "HAS_KEYCARD") return hasKeycard;
  if (sensorType === "AT_BEACON") return Boolean(curCell && curCell.t === 9);
  return false;
}

function triggerBump(rover) {
  rover.bumpTime = performance.now();
  playSfx("ERROR");
}

function startTween(sim, fromX, fromY, fromZ, toX, toY, toZ, isJump = false) {
  sim.rover.activeTween = {
    fromX,
    fromY,
    fromZ,
    toX,
    toY,
    toZ,
    isJump,
    startTime: performance.now(),
    duration: Math.max(90, 260 / sim.execSpeed)
  };
}

function handleLandingEffects(sim, nx, ny, nextCell) {
  if (nextCell.t === 4) {
    sim.hasKeycard = true;
    nextCell.t = 0;
    playSfx("KEYCARD");
  } else if (nextCell.t === 6) {
    let pairedPad = null;
    for (let py = 0; py < sim.gridSize && !pairedPad; py++) {
      for (let px = 0; px < sim.gridSize; px++) {
        if ((px !== nx || py !== ny) && sim.boardGrid[py][px].t === 6) {
          pairedPad = { x: px, y: py, z: sim.boardGrid[py][px].h };
          break;
        }
      }
    }
    if (pairedPad) {
      sim.rover.x = pairedPad.x;
      sim.rover.y = pairedPad.y;
      sim.rover.z = pairedPad.z;
      sim.rover.visualX = pairedPad.x;
      sim.rover.visualY = pairedPad.y;
      sim.rover.visualZ = pairedPad.z;
      sim.rover.activeTween = null;
      playSfx("WARP");
    }
  }
}

function executeAtomicCommand(sim, cmd, index, loopTag, onStatus) {
  const { rover, boardGrid, gridSize } = sim;
  sim.stepsExecuted += 1;

  if (cmd === "FORWARD") {
    const vector = DIRECTIONS[rover.dir];
    const nextX = rover.x + vector.dx;
    const nextY = rover.y + vector.dy;

    if (nextX < 0 || nextX >= gridSize || nextY < 0 || nextY >= gridSize) {
      triggerBump(rover);
      onStatus(`Step ${index + 1}${loopTag} Blocked! Drone cannot move off the grid edge from (${rover.x}, ${rover.y}).`, "error");
      return false;
    }

    const nextCell = boardGrid[nextY][nextX];
    if (nextCell.t === 1) {
      triggerBump(rover);
      onStatus(`Step ${index + 1}${loopTag} Collision! Rock obstacle at (${nextX}, ${nextY}).`, "error");
      return false;
    }
    if (nextCell.t === 2) {
      triggerBump(rover);
      onStatus(`Step ${index + 1}${loopTag} Hazard! Open chasm pit at (${nextX}, ${nextY}).`, "error");
      return false;
    }
    if (nextCell.t === 5 && !sim.hasKeycard) {
      triggerBump(rover);
      onStatus(`Step ${index + 1}${loopTag} Access Denied! Laser Gate requires a Golden Keycard.`, "error");
      return false;
    }
    if (nextCell.h !== rover.z) {
      triggerBump(rover);
      onStatus(`Step ${index + 1}${loopTag} Elevation Mismatch! Use Jump to move between Z${rover.z} and Z${nextCell.h}.`, "error");
      return false;
    }

    const prevX = rover.x;
    const prevY = rover.y;
    const prevZ = rover.z;
    rover.x = nextX;
    rover.y = nextY;
    rover.z = nextCell.h;
    startTween(sim, prevX, prevY, prevZ, rover.x, rover.y, rover.z, false);
    playSfx("MOVE");
    handleLandingEffects(sim, nextX, nextY, nextCell);
    onStatus(`Step ${index + 1}${loopTag}: Moved forward to (${rover.x}, ${rover.y}).`, "running");
    return true;
  }

  if (cmd === "JUMP") {
    const vector = DIRECTIONS[rover.dir];
    const nextX = rover.x + vector.dx;
    const nextY = rover.y + vector.dy;

    if (nextX < 0 || nextX >= gridSize || nextY < 0 || nextY >= gridSize) {
      triggerBump(rover);
      onStatus(`Step ${index + 1}${loopTag} Blocked! Cannot jump off the grid edge from (${rover.x}, ${rover.y}).`, "error");
      return false;
    }

    const nextCell = boardGrid[nextY][nextX];
    if (nextCell.t === 1 || nextCell.t === 2) {
      triggerBump(rover);
      onStatus(`Step ${index + 1}${loopTag} Unsafe Jump! Cannot land on rock/pit at (${nextX}, ${nextY}).`, "error");
      return false;
    }
    if (nextCell.t === 5 && !sim.hasKeycard) {
      triggerBump(rover);
      onStatus(`Step ${index + 1}${loopTag} Access Denied! Laser Gate at (${nextX}, ${nextY}) is locked.`, "error");
      return false;
    }

    const deltaZ = nextCell.h - rover.z;
    if (Math.abs(deltaZ) > 1) {
      triggerBump(rover);
      onStatus(`Step ${index + 1}${loopTag} Cliff Too Steep! Jump handles ±1 elevation (attempted Z${rover.z} → Z${nextCell.h}).`, "error");
      return false;
    }

    const prevX = rover.x;
    const prevY = rover.y;
    const prevZ = rover.z;
    rover.x = nextX;
    rover.y = nextY;
    rover.z = nextCell.h;
    startTween(sim, prevX, prevY, prevZ, rover.x, rover.y, rover.z, true);
    playSfx("JUMP");
    handleLandingEffects(sim, nextX, nextY, nextCell);
    onStatus(`Step ${index + 1}${loopTag}: Jumped to (${rover.x}, ${rover.y}) at Level Z${rover.z}.`, "running");
    return true;
  }

  if (cmd === "LEFT") {
    rover.dir = (rover.dir + 3) % 4;
    playSfx("TURN");
    onStatus(`Step ${index + 1}${loopTag}: Turned Left → Facing ${DIRECTIONS[rover.dir].name}.`, "running");
    return true;
  }

  if (cmd === "RIGHT") {
    rover.dir = (rover.dir + 1) % 4;
    playSfx("TURN");
    onStatus(`Step ${index + 1}${loopTag}: Turned Right → Facing ${DIRECTIONS[rover.dir].name}.`, "running");
    return true;
  }

  if (cmd === "PULSE") {
    const curCell = boardGrid[rover.y][rover.x];
    if (curCell && curCell.t === 9) {
      const goalKey = `${rover.x},${rover.y}`;
      rover.pulseTime = performance.now();
      if (sim.activatedGoals.has(goalKey)) {
        sim.activatedGoals.delete(goalKey);
        playSfx("PULSE_OFF");
        onStatus(`Step ${index + 1}${loopTag}: Beacon Pad at (${rover.x}, ${rover.y}) DEACTIVATED.`, "running");
      } else {
        sim.activatedGoals.add(goalKey);
        playSfx("PULSE");
        onStatus(`Step ${index + 1}${loopTag}: Beacon Pad at (${rover.x}, ${rover.y}) ACTIVATED!`, "running");
      }
      return true;
    }
    triggerBump(rover);
    onStatus(`Step ${index + 1}${loopTag}: No Beacon Pad under drone at (${rover.x}, ${rover.y}).`, "error");
    return false;
  }

  return true;
}

// Unified node expander used by both initial compilation and runtime COND/UNTIL branches
function expandNodeList(
  nodes,
  f1Body,
  f2Body,
  target = "MAIN",
  parentIdx = -1,
  baseSubIdx = -1,
  stackPrefix = "MAIN",
  callDepth = 0,
  budget = { count: 0 }
) {
  const out = [];
  if (callDepth > 12) {
    throw new Error("Call stack limit reached (max 12 nested F1/F2 calls).");
  }

  nodes.forEach((node, idx) => {
    const effParent = parentIdx >= 0 ? parentIdx : idx;
    const effSub = parentIdx >= 0 ? (baseSubIdx >= 0 ? baseSubIdx : idx) : -1;

    if (++budget.count > 260) {
      throw new Error("Infinite loop protection triggered (> 260 operations).");
    }

    const cmdName = typeof node === "string" ? node : node?.cmd;
    const line = typeof node === "object" && node !== null ? (node.line ?? -1) : -1;

    if (cmdName) {
      if (cmdName === "CALL_F1") {
        out.push(
          ...expandNodeList(f1Body, f1Body, f2Body, "F1", -1, -1, `${stackPrefix} → F1`, callDepth + 1, budget)
        );
      } else if (cmdName === "CALL_F2") {
        out.push(
          ...expandNodeList(f2Body, f1Body, f2Body, "F2", -1, -1, `${stackPrefix} → F2`, callDepth + 1, budget)
        );
      } else {
        out.push({
          kind: "CMD",
          cmd: cmdName,
          target,
          mainIdx: effParent,
          subIdx: effSub,
          line,
          label: stackPrefix
        });
      }
    } else if (node && node.type === "LOOP") {
      for (let iter = 1; iter <= node.count; iter++) {
        out.push(
          ...expandNodeList(
            node.body,
            f1Body,
            f2Body,
            target,
            effParent,
            effSub,
            `${stackPrefix} [Loop ${iter}/${node.count}]`,
            callDepth,
            budget
          )
        );
      }
    } else if (node && node.type === "COND") {
      out.push({
        kind: "COND",
        sensor: node.sensor,
        body: node.body,
        target,
        mainIdx: effParent,
        subIdx: effSub,
        line,
        label: `${stackPrefix} [IF ${SENSOR_LABELS[node.sensor]}]`
      });
    } else if (node && node.type === "UNTIL") {
      out.push({
        kind: "UNTIL",
        sensor: node.sensor,
        body: node.body,
        target,
        mainIdx: effParent,
        subIdx: effSub,
        line,
        label: `${stackPrefix} [Until ${UNTIL_LABELS[node.sensor]}]`
      });
    }
  });

  return out;
}

export function buildStepExecutor({ sim, programQueue, functionF1Body, functionF2Body, onHighlight, onUpdateUI, onStatus }) {
  let plan;
  try {
    plan = expandNodeList(programQueue, functionF1Body, functionF2Body, "MAIN", -1, -1, "MAIN");
  } catch (err) {
    onStatus(err.message, "error");
    return null;
  }

  const runtimeQueue = [...plan];

  const finishOrContinue = () => {
    if (runtimeQueue.length > 0) return "CONTINUE";
    return checkWinCondition(sim) ? "WIN" : "DONE";
  };

  return function stepNext() {
    if (runtimeQueue.length === 0) return checkWinCondition(sim) ? "WIN" : "DONE";

    const op = runtimeQueue.shift();
    sim.activeStackLabel = op.label;
    onHighlight(op.mainIdx, op.subIdx, op.line, op.target);

    if (op.kind === "CMD") {
      const ok = executeAtomicCommand(sim, op.cmd, op.mainIdx, ` (${op.label})`, onStatus);
      onUpdateUI();
      if (!ok) return "ERROR";
      return finishOrContinue();
    }

    if (op.kind === "COND") {
      const passed = evaluateCondition(sim, op.sensor);
      if (passed && op.body.length > 0) {
        try {
          const expanded = expandNodeList(op.body, functionF1Body, functionF2Body, op.target, op.mainIdx, op.subIdx, `${op.label} (TRUE)`);
          runtimeQueue.unshift(...expanded);
          onStatus(`${op.label} → TRUE! Executing branch...`, "running");
        } catch (err) {
          onStatus(err.message, "error");
          return "ERROR";
        }
      } else {
        onStatus(`${op.label} → FALSE (skipped).`, "running");
      }
      onUpdateUI();
      return finishOrContinue();
    }

    if (op.kind === "UNTIL") {
      const stopNow = evaluateCondition(sim, op.sensor);
      if (stopNow || op.body.length === 0) {
        onStatus(`${op.label} → Condition met! Exiting loop.`, "running");
        onUpdateUI();
        return finishOrContinue();
      }
      if (sim.stepsExecuted > 160) {
        onStatus("Repeat Until halted after 160 steps to prevent an infinite loop.", "error");
        return "ERROR";
      }
      try {
        const iterOps = expandNodeList(op.body, functionF1Body, functionF2Body, op.target, op.mainIdx, op.subIdx, op.label);
        iterOps.push(op);
        runtimeQueue.unshift(...iterOps);
      } catch (err) {
        onStatus(err.message, "error");
        return "ERROR";
      }
      onUpdateUI();
      return "CONTINUE";
    }

    return "DONE";
  };
}