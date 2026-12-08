const CMD_TO_TEXT = {
  FORWARD: "move_forward()",
  LEFT: "turn_left()",
  RIGHT: "turn_right()",
  JUMP: "jump()",
  PULSE: "pulse_beacon()",
  CALL_F1: "f1()",
  CALL_F2: "f2()"
};

const COND_TO_TEXT = {
  ON_SENSOR: "on_cyan()",
  AT_BEACON: "on_beacon()",
  HAS_KEYCARD: "has_keycard()",
  PATH_CLEAR: "path_clear()",
  PATH_BLOCKED: "path_blocked()",
  PATH_LEFT: "path_left()",
  PATH_RIGHT: "path_right()"
};

const UNTIL_TO_TEXT = {
  AT_BEACON: "on_beacon()",
  ON_SENSOR: "on_cyan()",
  HAS_KEYCARD: "has_keycard()",
  PATH_BLOCKED: "path_blocked()"
};

function serializeBlockList(blocks, indent = 0) {
  const pad = "    ".repeat(indent);
  const lines = [];

  for (const blk of blocks) {
    const cmdName = typeof blk === "string" ? blk : blk?.cmd;
    if (cmdName && CMD_TO_TEXT[cmdName]) {
      lines.push(`${pad}${CMD_TO_TEXT[cmdName]}`);
    } else if (blk && blk.type === "LOOP") {
      lines.push(`${pad}repeat ${blk.count || 2}:`);
      const body = serializeBlockList(blk.body || [], indent + 1);
      lines.push(body || `${pad}    pass`);
    } else if (blk && blk.type === "UNTIL") {
      const target = UNTIL_TO_TEXT[blk.sensor] || "on_beacon()";
      lines.push(`${pad}repeat_until ${target}:`);
      const body = serializeBlockList(blk.body || [], indent + 1);
      lines.push(body || `${pad}    pass`);
    } else if (blk && blk.type === "COND") {
      const cond = COND_TO_TEXT[blk.sensor] || "on_cyan()";
      lines.push(`${pad}if ${cond}:`);
      const thenBody = serializeBlockList(blk.body || [], indent + 1);
      lines.push(thenBody || `${pad}    pass`);
    }
  }
  return lines.join("\n");
}

export function blocksToCode({ mainQueue, f1Queue, f2Queue, allowFunction }) {
  const sections = [];

  if (allowFunction || f1Queue.length > 0) {
    sections.push(`def f1():\n${serializeBlockList(f1Queue, 1) || "    pass"}`);
  }
  if (allowFunction || f2Queue.length > 0) {
    sections.push(`def f2():\n${serializeBlockList(f2Queue, 1) || "    pass"}`);
  }

  const mainBody = serializeBlockList(mainQueue, 0);
  sections.push(`# Main Program\n${mainBody}`);

  return sections.join("\n\n").trim() + "\n";
}

const TEXT_TO_CMD = {
  "move_forward()": "FORWARD",
  "moveforward()": "FORWARD",
  "turn_left()": "LEFT",
  "turnleft()": "LEFT",
  "turn_right()": "RIGHT",
  "turnright()": "RIGHT",
  "jump()": "JUMP",
  "pulse_beacon()": "PULSE",
  "pulsebeacon()": "PULSE",
  "f1()": "CALL_F1",
  "f2()": "CALL_F2"
};

const TEXT_TO_COND = {
  "on_cyan()": "ON_SENSOR",           "oncyan()": "ON_SENSOR",
  "on_sensor()": "ON_SENSOR",         "onsensor()": "ON_SENSOR",
  "on_beacon()": "AT_BEACON",         "onbeacon()": "AT_BEACON",
  "at_beacon()": "AT_BEACON",         "atbeacon()": "AT_BEACON",
  "has_keycard()": "HAS_KEYCARD",     "haskeycard()": "HAS_KEYCARD",
  "path_clear()": "PATH_CLEAR",       "pathclear()": "PATH_CLEAR",
  "path_blocked()": "PATH_BLOCKED",   "pathblocked()": "PATH_BLOCKED",
  "path_left()": "PATH_LEFT",         "pathleft()": "PATH_LEFT",
  "path_right()": "PATH_RIGHT",       "pathright()": "PATH_RIGHT"
};

export function codeToBlocks(sourceText, levelRules = {}) {
  const mainQueue = [];
  const f1Queue = [];
  const f2Queue = [];

  // Stack tracks { indent, targetArray }
  const stack = [{ indent: 0, target: mainQueue }];
  const rawLines = sourceText.split(/\r?\n/);

  for (let i = 0; i < rawLines.length; i++) {
    const lineNum = i + 1;
    const raw = rawLines[i];
    const noComment = raw.replace(/#.*$/, "").replace(/\s+$/, "");
    if (!noComment.trim()) continue;

    const expanded = noComment.replace(/\t/g, "    ");
    const indent = expanded.match(/^ */)[0].length;
    const stmt = expanded.trim();

    while (stack.length > 1 && indent < stack[stack.length - 1].indent) {
      stack.pop();
    }
    const currentFrame = stack[stack.length - 1];
    if (indent > currentFrame.indent) {
      throw new Error(`Line ${lineNum}: Unexpected indentation.`);
    }

    if (stmt === "pass") continue;

    // 1. Function Definition: def f1(): or def f2():
    const fnMatch = stmt.match(/^def\s+(f1|f2)\s*\(\s*\)\s*:$/i);
    if (fnMatch) {
      if (indent !== 0) {
        throw new Error(`Line ${lineNum}: Function "${fnMatch[1]}" must be at top level (no indent).`);
      }
      if (levelRules.allowFunction === false) {
        throw new Error(`Line ${lineNum}: Functions are locked on this mission.`);
      }
      const fnName = fnMatch[1].toLowerCase();
      const targetArr = fnName === "f1" ? f1Queue : f2Queue;
      targetArr.length = 0;
      stack.push({ indent: indent + 4, target: targetArr });
      continue;
    }

    // 2. Repeat N loop: repeat 3:
    const repMatch = stmt.match(/^repeat\s+(\d+)\s*:$/i);
    if (repMatch) {
      if (levelRules.allowLoop === false) {
        throw new Error(`Line ${lineNum}: Repeat loops are locked on this mission.`);
      }
      const count = Math.max(1, Math.min(20, Number(repMatch[1])));
      const block = { type: "LOOP", count, body: [], line: lineNum };
      currentFrame.target.push(block);
      stack.push({ indent: indent + 4, target: block.body });
      continue;
    }

    // 3. Repeat Until: repeat_until on_beacon(): (also accepts legacy repeat_until_goal:)
    const untilMatch = stmt.match(/^repeat_until(?:_goal)?(?:\s+([a-zA-Z0-9_]+\(\)))?\s*:$/i);
    if (untilMatch) {
      if (levelRules.allowRepeatUntil === false) {
        throw new Error(`Line ${lineNum}: Repeat-Until is locked on this mission.`);
      }
      const rawSensor = untilMatch[1] ? untilMatch[1].toLowerCase() : "on_beacon()";
      const sensorKey = TEXT_TO_COND[rawSensor];
      if (!sensorKey || sensorKey === "PATH_CLEAR") {
        throw new Error(`Line ${lineNum}: Invalid repeat_until sensor. Try on_beacon(), on_cyan(), has_keycard(), or path_blocked().`);
      }
      const block = { type: "UNTIL", sensor: sensorKey, body: [], line: lineNum };
      currentFrame.target.push(block);
      stack.push({ indent: indent + 4, target: block.body });
      continue;
    }

    // 4. Conditional: if <sensor>:
    const ifMatch = stmt.match(/^if\s+([a-zA-Z0-9_]+\(\))\s*:$/i);
    if (ifMatch) {
      if (levelRules.allowConditional === false) {
        throw new Error(`Line ${lineNum}: Sensor conditionals are locked on this mission.`);
      }
      const condKey = TEXT_TO_COND[ifMatch[1].toLowerCase()];
      if (!condKey) {
        throw new Error(`Line ${lineNum}: Unknown sensor "${ifMatch[1]}". Try on_cyan(), on_beacon(), has_keycard(), path_clear(), or path_blocked().`);
      }
      const block = { type: "COND", sensor: condKey, body: [], line: lineNum };
      currentFrame.target.push(block);
      stack.push({ indent: indent + 4, target: block.body });
      continue;
    }

    // 5. Atomic Command / Function Call
    const cmdType = TEXT_TO_CMD[stmt.toLowerCase()];
    if (cmdType) {
      if ((cmdType === "CALL_F1" || cmdType === "CALL_F2") && levelRules.allowFunction === false) {
        throw new Error(`Line ${lineNum}: Function calls are locked on this mission.`);
      }
      currentFrame.target.push({ cmd: cmdType, line: lineNum });
      continue;
    }

    throw new Error(`Line ${lineNum}: Unknown statement "${stmt}". Check spelling, colons (:), and parentheses ().`);
  }

  return { mainQueue, f1Queue, f2Queue };
}