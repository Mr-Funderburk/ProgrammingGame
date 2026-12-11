import {
  CURRICULUM_LEVELS,
  DIRECTIONS,
  COMMAND_META,
  SENSOR_LABELS,
  UNTIL_LABELS
} from "./levels/curriculum.js";
import { initLevelBuilder } from "./levels/builder.js";
import { IsometricRenderer } from "./engine/renderer.js";
import {
  createSimulationState,
  resetSimState,
  updateRoverTween,
  checkWinCondition,
  buildStepExecutor
} from "./engine/simulation.js";
import { playSfx, setSoundEnabled, toggleSound } from "./utils/audio.js";
import {
  loadProgressData,
  saveLevelStars,
  saveLevelProgram,
  copyToClipboard,
  loadSettings,
  saveSettings,
  clearProgressData
} from "./utils/storage.js";
import { blocksToCode, codeToBlocks } from "./utils/codeParser.js";


// =========================================================================
// APPLICATION STATE
// =========================================================================
const levels = [...CURRICULUM_LEVELS];
const sim = createSimulationState();
const { levelStars, savedPrograms } = loadProgressData();

let currentLevelIndex = 0;
let programQueue = [];
let functionF1Body = [];
let functionF2Body = [];
let activeTarget = "MAIN"; // "MAIN" | "F1" | "F2"

let isRunning = false;
let runTimer = null;
let activeExecutionTarget = "MAIN";
let activeExecutionIndex = -1;
let activeSubExecutionIndex = -1;
let stepCursor = null;
let dragState = null;
let victoryModalTimer = null;
let statusToastTimer = null;
let statusToastFadeTimer = null;

const STATUS_TOAST_DURATION_MS = 6000;
const STATUS_TOAST_FADE_DURATION_MS = 500;

let editorMode = "BLOCKS"; // "BLOCKS" | "TEXT"

const btnModeBlocks = document.getElementById("btnModeBlocks");
const btnModeText = document.getElementById("btnModeText");
const blocksWorkspaceEl = document.getElementById("blocksWorkspace");
const textWorkspaceEl = document.getElementById("textWorkspace");
const codeEditorInputEl = document.getElementById("codeEditorInput");
const codeSyntaxErrorEl = document.getElementById("codeSyntaxError");

// =========================================================================
// DOM REFERENCES
// =========================================================================
const levelSelectEl = document.getElementById("levelSelect");
const btnPrevLevel = document.getElementById("btnPrevLevel");
const btnNextLevel = document.getElementById("btnNextLevel");
const boardGridTitleEl = document.getElementById("boardGridTitle");
const missionStarBadgeEl = document.getElementById("missionStarBadge");
const totalStarsLabelEl = document.getElementById("totalStarsLabel");
const missionHintEl = document.getElementById("missionHint");
const mobileHudParEl = document.getElementById("mobileHudPar");
const mobileHudStepsEl = document.getElementById("mobileHudSteps");
const mobileHudGoalsEl = document.getElementById("mobileHudGoals");
const btnMobileHint = document.getElementById("btnMobileHint");
const mobileHintPopoverEl = document.getElementById("mobileHintPopover");
const mobileHintTextEl = document.getElementById("mobileHintText");
const mobileTelemetryTextEl = document.getElementById("mobileTelemetryText");

const isoCanvasEl = document.getElementById("isoCanvas");
const btnRotateLeft = document.getElementById("btnRotateLeft");
const btnRotateRight = document.getElementById("btnRotateRight");
const btnZoomOut = document.getElementById("btnZoomOut");
const btnZoomReset = document.getElementById("btnZoomReset");
const btnZoomIn = document.getElementById("btnZoomIn");

const valPosEl = document.getElementById("valPos");
const valElevEl = document.getElementById("valElev");
const valDirEl = document.getElementById("valDir");
const valGoalsEl = document.getElementById("valGoals");
const valKeycardEl = document.getElementById("valKeycard");
const valStackEl = document.getElementById("valStack");
const valSensorEl = document.getElementById("valSensor");
const valBlockCountEl = document.getElementById("valBlockCount");
const stepCounterLabelEl = document.getElementById("stepCounterLabel");

const activeTargetBadgeEl = document.getElementById("activeTargetBadge");
const btnLoopCmd = document.getElementById("btnLoopCmd");
const btnCallF1Cmd = document.getElementById("btnCallF1Cmd");
const btnCallF2Cmd = document.getElementById("btnCallF2Cmd");
const btnCondCmd = document.getElementById("btnCondCmd");
const btnRepeatUntilCmd = document.getElementById("btnRepeatUntilCmd");

const f1SectionEl = document.getElementById("f1Section");
const f1ListEl = document.getElementById("f1List");
const f1CountBadgeEl = document.getElementById("f1CountBadge");
const btnClearF1 = document.getElementById("btnClearF1");
const f2SectionEl = document.getElementById("f2Section");
const f2ListEl = document.getElementById("f2List");
const f2CountBadgeEl = document.getElementById("f2CountBadge");
const btnClearF2 = document.getElementById("btnClearF2");
const mainSectionEl = document.getElementById("mainSection");
const mobileProgramTabsEl = document.getElementById("mobileProgramTabs");
const mobileProgramTabEls = mobileProgramTabsEl.querySelectorAll("[data-program-target]");
const btnClearMain = document.getElementById("btnClearMain");
const queueListEl = document.getElementById("queueList");
const queueCountLabelEl = document.getElementById("queueCountLabel");

const btnRun = document.getElementById("btnRun");
const btnStep = document.getElementById("btnStep");
const btnReset = document.getElementById("btnReset");
const btnClear = document.getElementById("btnClear");
const btnMobileSpeed = document.getElementById("btnMobileSpeed");
const statusBannerEl = document.getElementById("statusBanner");

const guideModalEl = document.getElementById("guideModal");
const btnOpenGuide = document.getElementById("btnOpenGuide");
const btnCloseGuide = document.getElementById("btnCloseGuide");

const progressModalEl = document.getElementById("progressModal");
const btnStarsReport = document.getElementById("btnStarsReport");
const btnCloseProgress = document.getElementById("btnCloseProgress");
const progressSummaryHeaderEl = document.getElementById("progressSummaryHeader");
const progressListEl = document.getElementById("progressList");
const btnCopyProgressReport = document.getElementById("btnCopyProgressReport");

const settingsModalEl = document.getElementById("settingsModal");
const btnOpenSettings = document.getElementById("btnOpenSettings");
const btnCloseSettings = document.getElementById("btnCloseSettings");
const btnSettingsSound = document.getElementById("btnSettingsSound");
const btnSettingsColorblind = document.getElementById("btnSettingsColorblind");
const btnSettingsResetProgress = document.getElementById("btnSettingsResetProgress");
const settingsResetConfirmRowEl = document.getElementById("settingsResetConfirmRow");
const btnSettingsConfirmReset = document.getElementById("btnSettingsConfirmReset");
const btnSettingsCancelReset = document.getElementById("btnSettingsCancelReset");
const settingsFeedbackEl = document.getElementById("settingsFeedback");

const mobileDrawerEl = document.getElementById("mobileDrawer");
const btnMobileMenu = document.getElementById("btnMobileMenu");
const btnCloseMobileDrawer = document.getElementById("btnCloseMobileDrawer");
const btnDrawerStars = document.getElementById("btnDrawerStars");
const btnDrawerBuilder = document.getElementById("btnDrawerBuilder");
const btnDrawerGuide = document.getElementById("btnDrawerGuide");
const btnDrawerSettings = document.getElementById("btnDrawerSettings");
const drawerStarsLabelEl = document.getElementById("drawerStarsLabel");
const btnOpenBuilderEl = document.getElementById("btnOpenBuilder");

const userSettings = loadSettings();

const victoryModalEl = document.getElementById("victoryModal");
const victoryStarsDisplayEl = document.getElementById("victoryStarsDisplay");
const victoryHeadlineEl = document.getElementById("victoryHeadline");
const victoryMissionNameEl = document.getElementById("victoryMissionName");
const victoryBadgeRowEl = document.getElementById("victoryBadgeRow");
const victoryStatBlocksEl = document.getElementById("victoryStatBlocks");
const victoryStatStepsEl = document.getElementById("victoryStatSteps");
const victoryStatBeaconsEl = document.getElementById("victoryStatBeacons");
const victoryStatTotalStarsEl = document.getElementById("victoryStatTotalStars");
const victoryTipEl = document.getElementById("victoryTip");
const btnCloseVictory = document.getElementById("btnCloseVictory");
const btnVictoryReview = document.getElementById("btnVictoryReview");
const btnVictoryReplay = document.getElementById("btnVictoryReplay");
const btnVictoryNext = document.getElementById("btnVictoryNext");

const renderer = new IsometricRenderer(isoCanvasEl, (zoom) => {
  btnZoomReset.textContent = `${Math.round(zoom * 100)}%`;
});
btnZoomReset.textContent = `${Math.round(renderer.zoom * 100)}%`;


function hideSyntaxError() {
  codeSyntaxErrorEl.textContent = "";
  codeSyntaxErrorEl.classList.add("is-hidden");
}

function showSyntaxError(msg) {
  codeSyntaxErrorEl.textContent = msg;
  codeSyntaxErrorEl.classList.remove("is-hidden");
}

/**
 * Parses text editor code into programQueue, functionF1Body, and functionF2Body.
 * Returns true if valid, false if a syntax/mission-rule error occurred.
 */
function syncTextToBlocks() {
  const level = levels[currentLevelIndex];
  try {
    const parsed = codeToBlocks(codeEditorInputEl.value, level);
    programQueue = parsed.mainQueue;
    functionF1Body = parsed.f1Queue;
    functionF2Body = parsed.f2Queue;
    hideSyntaxError();
    persistCurrentProgram();
    updateStateMonitor();
    return true;
  } catch (err) {
    showSyntaxError(err.message);
    return false;
  }
}

function syncBlocksToText() {
  const level = levels[currentLevelIndex];
  codeEditorInputEl.value = blocksToCode({
    mainQueue: programQueue,
    f1Queue: functionF1Body,
    f2Queue: functionF2Body,
    allowFunction: level.allowFunction
  });
  hideSyntaxError();
}

function switchEditorMode(targetMode) {
  if (isRunning || editorMode === targetMode) return;

  if (targetMode === "TEXT") {
    syncBlocksToText();
    editorMode = "TEXT";
    btnModeBlocks.classList.remove("active-mode");
    btnModeText.classList.add("active-mode");
    blocksWorkspaceEl.classList.add("is-hidden");
    textWorkspaceEl.classList.remove("is-hidden");
    mobileProgramTabsEl.classList.add("is-hidden");
    activeTargetBadgeEl.textContent = "MODE: PYTHON";
    codeEditorInputEl.focus();
  } else {
    // Validate and convert text -> blocks before switching back
    if (!syncTextToBlocks()) {
      setStatus("Fix the syntax error in your Python code before switching to Blocks.", "error");
      return;
    }
    editorMode = "BLOCKS";
    btnModeText.classList.remove("active-mode");
    btnModeBlocks.classList.add("active-mode");
    textWorkspaceEl.classList.add("is-hidden");
    blocksWorkspaceEl.classList.remove("is-hidden");
    mobileProgramTabsEl.classList.toggle("is-hidden", !levels[currentLevelIndex].allowFunction);
    setActiveTarget(activeTarget);
    renderQueue();
  }
}


// =========================================================================
// PROGRESS & BLOCK HELPERS
// =========================================================================
function persistCurrentProgram() {
  saveLevelProgram(savedPrograms, levels[currentLevelIndex], programQueue, functionF1Body, functionF2Body);
}

function countSequenceBlocks(list) {
  let sum = 0;
  for (const item of list) {
    sum += 1;
    if (item && Array.isArray(item.body)) sum += countSequenceBlocks(item.body);
  }
  return sum;
}

function countTotalBlocks() {
  return (
    countSequenceBlocks(programQueue) +
    countSequenceBlocks(functionF1Body) +
    countSequenceBlocks(functionF2Body)
  );
}

function renderMissionStarBadge() {
  const level = levels[currentLevelIndex];
  const earned = level.isCustom ? 0 : levelStars[level.id] || 0;
  const starStr = "★".repeat(earned) + "☆".repeat(3 - earned);
  missionStarBadgeEl.textContent = `PAR: ${level.parBlocks} BLOCKS • ${starStr}`;
  mobileHudParEl.textContent = `PAR ${level.parBlocks} • ${starStr}`;
}

function renderTotalStarsHeader() {
  const curriculumCount = CURRICULUM_LEVELS.length;
  let earnedSum = 0;
  for (const lvl of CURRICULUM_LEVELS) {
    earnedSum += levelStars[lvl.id] || 0;
  }
  const starText = `${earnedSum} / ${curriculumCount * 3}`;
  totalStarsLabelEl.textContent = `★ ${starText}`;
  drawerStarsLabelEl.textContent = starText;
}

function populateLevelSelect() {
  levelSelectEl.innerHTML = "";
  levels.forEach((lvl, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    const stars = lvl.isCustom ? 0 : levelStars[lvl.id] || 0;
    opt.textContent = stars > 0 ? `${lvl.title} (${"★".repeat(stars)})` : lvl.title;
    levelSelectEl.appendChild(opt);
  });
}

// =========================================================================
// LEVEL LOADING & SIMULATION RESET
// =========================================================================
function loadLevel(index, clearQueue = true) {
  currentLevelIndex = index;
  const level = levels[index];
  const gridSize = level.grid.length;
  levelSelectEl.value = index;
  btnPrevLevel.disabled = index <= 0;
  btnNextLevel.disabled = index >= levels.length - 1;
  boardGridTitleEl.innerHTML = `Isometric Telemetry Grid (${gridSize}&times;${gridSize})`;
  missionHintEl.textContent = level.hint;
  mobileHintTextEl.textContent = level.hint;
  mobileHintPopoverEl.classList.add("is-hidden");
  btnMobileHint.setAttribute("aria-expanded", "false");

  btnLoopCmd.style.display = level.allowLoop ? "flex" : "none";
  btnCallF1Cmd.style.display = level.allowFunction ? "flex" : "none";
  btnCallF2Cmd.style.display = level.allowFunction ? "flex" : "none";
  f1SectionEl.classList.toggle("is-hidden", !level.allowFunction);
  f2SectionEl.classList.toggle("is-hidden", !level.allowFunction);
  mobileProgramTabsEl.classList.toggle("is-hidden", editorMode !== "BLOCKS" || !level.allowFunction);
  btnCondCmd.style.display = level.allowConditional ? "flex" : "none";
  btnRepeatUntilCmd.style.display = level.allowRepeatUntil ? "flex" : "none";

  renderMissionStarBadge();
  renderTotalStarsHeader();

  if (clearQueue) {
    const saved = !level.isCustom ? savedPrograms[level.id] : null;
    if (saved && Array.isArray(saved.main)) {
      programQueue = structuredClone(saved.main);
      functionF1Body = Array.isArray(saved.f1) ? structuredClone(saved.f1) : [];
      functionF2Body = Array.isArray(saved.f2) ? structuredClone(saved.f2) : [];
    } else {
      programQueue = [];
      functionF1Body = [];
      functionF2Body = [];
    }
    setActiveTarget("MAIN");
    renderQueue();

    syncBlocksToText();
    document.getElementById("chipLoop").style.display = level.allowLoop ? "inline-block" : "none";
    document.getElementById("chipFunc").style.display = level.allowFunction ? "inline-block" : "none";
    document.getElementById("chipCond").style.display = level.allowConditional ? "inline-block" : "none";
    document.getElementById("chipUntil").style.display = level.allowRepeatUntil ? "inline-block" : "none";
    if (editorMode === "TEXT") {
      activeTargetBadgeEl.textContent = "MODE: PYTHON";
    }
  }
  updateLineNumbers();
  resetSimulation();
}

function resetSimulation() {
  closeVictoryModal();
  renderer.clearConfetti();
  stopExecutionLoop();
  const level = levels[currentLevelIndex];
  resetSimState(sim, level);

  activeExecutionTarget = "MAIN";
  activeExecutionIndex = -1;
  activeSubExecutionIndex = -1;
  if (editorMode === "TEXT") { syncLineFromCursor(); }
  renderQueue();
  updateStateMonitor();
  setStatus(`Ready on ${level.title}. Build an algorithm and press Run.`, "neutral");
}

// =========================================================================
// STATE MONITOR & STATUS BANNER
// =========================================================================
function updateStateMonitor() {
  const { rover, boardGrid, gridSize, activatedGoals, hasKeycard, activeStackLabel, stepsExecuted } = sim;
  valPosEl.textContent = `(${rover.x}, ${rover.y})`;
  valElevEl.textContent = `Level ${rover.z}`;
  valDirEl.textContent = DIRECTIONS[rover.dir].name;

  let totalGoals = 0;
  let hasGateInLevel = false;
  let hasKeyInLevel = false;
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const t = boardGrid[y][x].t;
      if (t === 9) totalGoals++;
      if (t === 5) hasGateInLevel = true;
      if (t === 4) hasKeyInLevel = true;
    }
  }

  valGoalsEl.textContent = `${activatedGoals.size} / ${totalGoals}`;
  valKeycardEl.textContent =
    hasKeyInLevel || hasGateInLevel || hasKeycard ? (hasKeycard ? "COLLECTED" : "MISSING") : "N/A";
  valKeycardEl.style.color = hasKeycard ? "#facc15" : "#38bdf8";
  valStackEl.textContent = activeStackLabel;
  stepCounterLabelEl.textContent = `STEP: ${stepsExecuted}`;
  valBlockCountEl.textContent = String(countTotalBlocks());
  mobileHudStepsEl.textContent = `STEP ${stepsExecuted}`;
  mobileHudGoalsEl.textContent = `${activatedGoals.size}/${totalGoals} ★`;

  const curCell = boardGrid[rover.y] && boardGrid[rover.y][rover.x];
  if (curCell) {
    const typeNames = {
      0: `Ground (Z${curCell.h})`,
      3: "Cyan Sensor Pad",
      4: "Keycard Tile",
      5: hasKeycard ? "Unlocked Gate" : "Locked Gate",
      6: "Quantum Teleporter",
      9: activatedGoals.has(`${rover.x},${rover.y}`) ? "Beacon (ACTIVE)" : "Beacon Pad"
    };
    valSensorEl.textContent = typeNames[curCell.t] || `Level Z${curCell.h}`;
  }
  mobileTelemetryTextEl.textContent = `Pos (${rover.x},${rover.y}) • Z${rover.z} • ${DIRECTIONS[rover.dir].name} • Key: ${valKeycardEl.textContent} • ${valSensorEl.textContent}`;
}

function clearStatusToastTimers() {
  if (statusToastTimer !== null) {
    clearTimeout(statusToastTimer);
    statusToastTimer = null;
  }
  if (statusToastFadeTimer !== null) {
    clearTimeout(statusToastFadeTimer);
    statusToastFadeTimer = null;
  }
}

function setStatus(message, tone = "neutral", showNextBtn = false) {
  clearStatusToastTimers();
  statusBannerEl.className = "status-banner";
  if (tone === "success") statusBannerEl.classList.add("success");
  else if (tone === "error") statusBannerEl.classList.add("error");
  else if (tone === "running") statusBannerEl.classList.add("running");
  if (tone === "error" && window.matchMedia("(max-width: 680px)").matches) {
    statusBannerEl.classList.add("mobile-toast");
  }

  statusBannerEl.innerHTML = "";
  const span = document.createElement("span");
  span.textContent = message;
  statusBannerEl.appendChild(span);

  if (statusBannerEl.classList.contains("mobile-toast")) {
    const dismissBtn = document.createElement("button");
    dismissBtn.type = "button";
    dismissBtn.className = "status-toast-dismiss";
    dismissBtn.setAttribute("aria-label", "Dismiss message");
    dismissBtn.textContent = "×";
    statusBannerEl.appendChild(dismissBtn);

    statusToastTimer = setTimeout(() => {
      statusToastTimer = null;
      statusBannerEl.classList.add("is-fading");
      statusToastFadeTimer = setTimeout(() => {
        statusToastFadeTimer = null;
        statusBannerEl.classList.remove("mobile-toast", "is-fading");
      }, STATUS_TOAST_FADE_DURATION_MS);
    }, STATUS_TOAST_DURATION_MS);
  }

  if (showNextBtn && currentLevelIndex < levels.length - 1) {
    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "next-mission-btn";
    nextBtn.textContent = "Next Mission →";
    nextBtn.addEventListener("click", () => loadLevel(currentLevelIndex + 1, true));
    statusBannerEl.appendChild(nextBtn);
  }
}

statusBannerEl.addEventListener("click", () => {
  if (statusBannerEl.classList.contains("mobile-toast")) {
    clearStatusToastTimers();
    statusBannerEl.classList.remove("mobile-toast", "is-fading");
  }
});

// =========================================================================
// COMMAND QUEUE & DRAG/DROP BUILDER
// =========================================================================
function getTargetArray() {
  if (!levels[currentLevelIndex].allowFunction) return programQueue;
  if (activeTarget === "F1") return functionF1Body;
  if (activeTarget === "F2") return functionF2Body;
  return programQueue;
}

function setActiveTarget(target) {
  activeTarget = target;
  const isMain = target === "MAIN";
  const isF1 = target === "F1";
  const isF2 = target === "F2";
  mainSectionEl.classList.toggle("selected-container", isMain);
  queueListEl.classList.toggle("selected-container", isMain);
  f1SectionEl.classList.toggle("selected-container", isF1);
  f2SectionEl.classList.toggle("selected-container", isF2);
  mobileProgramTabEls.forEach((tab) => {
    const isSelected = tab.dataset.programTarget === target;
    tab.classList.toggle("active", isSelected);
    tab.classList.toggle("active-mode", isSelected);
    tab.setAttribute("aria-pressed", String(isSelected));
  });
  if (editorMode === "BLOCKS") {
    activeTargetBadgeEl.textContent = `TARGET: ${target}`;
  }
}

function clearSection(target) {
  if (isRunning) return;
  if (stepCursor) stopExecutionLoop();
  if (target === "F1") {
    functionF1Body = [];
  } else if (target === "F2") {
    functionF2Body = [];
  } else {
    programQueue = [];
  }
  persistCurrentProgram();
  renderQueue();
  updateStateMonitor();
  if (editorMode === "TEXT") {
    syncBlocksToText();
  }
  const label = target === "F1" ? "Function F1" : target === "F2" ? "Function F2" : "Main sequence";
  setStatus(`${label} cleared.`, "neutral");
}

function addCommand(cmd) {
  if (isRunning) return;
  const arr = getTargetArray();
  if ((cmd === "CALL_F1" && activeTarget === "F1") || (cmd === "CALL_F2" && activeTarget === "F2")) {
    setStatus(`${activeTarget} cannot call itself directly.`, "error");
    return;
  }
  if (arr.length >= 24) {
    setStatus("Maximum 24 blocks reached in this sequence.", "error");
    return;
  }
  arr.push(cmd);
  persistCurrentProgram();
  renderQueue();
  updateStateMonitor();
}

function addContainerBlock(type) {
  if (isRunning) return;
  const arr = getTargetArray();
  if (arr.length >= 24) {
    setStatus("Maximum 24 blocks reached in this sequence.", "error");
    return;
  }
  if (type === "LOOP") arr.push({ type: "LOOP", count: 3, body: [] });
  else if (type === "COND") arr.push({ type: "COND", sensor: "ON_SENSOR", body: [] });
  else if (type === "UNTIL") arr.push({ type: "UNTIL", sensor: "AT_BEACON", body: [] });

  persistCurrentProgram();
  renderQueue();
  updateStateMonitor();
}

function moveArrayItem(arr, idx, delta) {
  const targetIdx = idx + delta;
  if (targetIdx < 0 || targetIdx >= arr.length) return;
  [arr[idx], arr[targetIdx]] = [arr[targetIdx], arr[idx]];
  persistCurrentProgram();
  renderQueue();
}

function attachDragReorderHandlers(el, arr, idx) {
  if (isRunning) return;
  el.draggable = true;
  el.classList.add("is-draggable-block");

  el.addEventListener("dragstart", (e) => {
    e.stopPropagation();
    dragState = { arr, fromIdx: idx };
    el.classList.add("is-dragging");
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(idx));
    }
  });

  el.addEventListener("dragend", (e) => {
    e.stopPropagation();
    el.classList.remove("is-dragging");
    document
      .querySelectorAll(".drag-over-above, .drag-over-below")
      .forEach((node) => node.classList.remove("drag-over-above", "drag-over-below"));
    dragState = null;
  });

  el.addEventListener("dragover", (e) => {
    if (!dragState || dragState.arr !== arr || dragState.fromIdx === idx) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = el.getBoundingClientRect();
    const isTopHalf = e.clientY < rect.top + rect.height * 0.5;
    el.classList.toggle("drag-over-above", isTopHalf);
    el.classList.toggle("drag-over-below", !isTopHalf);
  });

  el.addEventListener("dragleave", (e) => {
    e.stopPropagation();
    el.classList.remove("drag-over-above", "drag-over-below");
  });

  el.addEventListener("drop", (e) => {
    if (!dragState || dragState.arr !== arr) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = el.getBoundingClientRect();
    const isTopHalf = e.clientY < rect.top + rect.height * 0.5;
    el.classList.remove("drag-over-above", "drag-over-below");

    const fromIdx = dragState.fromIdx;
    if (fromIdx === idx) return;

    let insertIdx = isTopHalf ? idx : idx + 1;
    const [moved] = arr.splice(fromIdx, 1);
    if (fromIdx < insertIdx) insertIdx -= 1;
    arr.splice(insertIdx, 0, moved);

    dragState = null;
    persistCurrentProgram();
    renderQueue();
  });
}

function createBlockActionButtons(arr, idx) {
  const wrap = document.createElement("div");
  wrap.className = "block-actions";

  const upBtn = document.createElement("button");
  upBtn.type = "button";
  upBtn.className = "reorder-btn";
  upBtn.title = "Move Block Up";
  upBtn.textContent = "▲";
  upBtn.disabled = isRunning || idx === 0;
  upBtn.addEventListener("click", () => moveArrayItem(arr, idx, -1));

  const downBtn = document.createElement("button");
  downBtn.type = "button";
  downBtn.className = "reorder-btn";
  downBtn.title = "Move Block Down";
  downBtn.textContent = "▼";
  downBtn.disabled = isRunning || idx === arr.length - 1;
  downBtn.addEventListener("click", () => moveArrayItem(arr, idx, 1));

  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.className = "remove-step-btn";
  delBtn.title = "Remove Block";
  delBtn.textContent = "✕";
  delBtn.disabled = isRunning;
  delBtn.addEventListener("click", () => {
    if (isRunning) return;
    arr.splice(idx, 1);
    persistCurrentProgram();
    renderQueue();
    updateStateMonitor();
  });

  wrap.appendChild(upBtn);
  wrap.appendChild(downBtn);
  wrap.appendChild(delBtn);
  return wrap;
}

function renderSequenceList(containerEl, listArr, listTarget = "MAIN") {
  const isMainQueue = listTarget === "MAIN";
  containerEl.innerHTML = "";
  
  if (listArr.length === 0) {
    const empty = document.createElement("div");
    empty.className = "queue-empty";
    empty.textContent = isMainQueue
      ? "No commands queued yet. Click commands above to build your algorithm."
      : "Empty subroutine. Click this box to activate, then add commands.";
    containerEl.appendChild(empty);
    return;
  }

  listArr.forEach((item, index) => {
    const isCurrentBlock = listTarget === activeExecutionTarget && index === activeExecutionIndex;
    const cmdStr = typeof item === "string" ? item : item?.cmd;

    if (cmdStr) {
      const meta = COMMAND_META[cmdStr] || { label: cmdStr, color: "#38bdf8" };
      const row = document.createElement("div");
      row.className = `queue-item${isCurrentBlock ? " is-executing" : ""}`;

      const left = document.createElement("div");
      left.className = "queue-item-left";
      left.innerHTML = `
        <span class="drag-grip" title="Drag to reorder">&#8942;&#8942;</span>
        <span class="step-index">${index + 1}</span>
        <span class="cmd-dot" style="background:${meta.color};"></span>
        <span>${meta.label}</span>
      `;

      row.appendChild(left);
      row.appendChild(createBlockActionButtons(listArr, index));
      attachDragReorderHandlers(row, listArr, index);
      containerEl.appendChild(row);
    } else if (item && (item.type === "LOOP" || item.type === "COND" || item.type === "UNTIL")) {
      const block = document.createElement("div");
      const blockClass =
        item.type === "LOOP" ? "loop-block" : item.type === "COND" ? "cond-block" : "until-block";
      block.className = `${blockClass}${isCurrentBlock ? " is-executing" : ""}`;

      const header = document.createElement("div");
      header.className = "loop-header";

      const title = document.createElement("div");
      title.className =
        item.type === "LOOP" ? "loop-title" : item.type === "COND" ? "cond-title" : "until-title";

      const gripSpan = document.createElement("span");
      gripSpan.className = "drag-grip";
      gripSpan.title = "Drag to reorder";
      gripSpan.innerHTML = "&#8942;&#8942;";
      title.appendChild(gripSpan);

      const stepSpan = document.createElement("span");
      stepSpan.className = "step-index";
      stepSpan.textContent = String(index + 1);
      title.appendChild(stepSpan);

      if (item.type === "LOOP") {
        const lbl = document.createElement("span");
        lbl.textContent = "Repeat";
        const sel = document.createElement("select");
        sel.className = "loop-count-select";
        for (let c = 2; c <= 12; c++) {
          const opt = document.createElement("option");
          opt.value = c;
          opt.textContent = `${c}×`;
          if (item.count === c) opt.selected = true;
          sel.appendChild(opt);
        }
        sel.addEventListener("change", () => {
          item.count = Number(sel.value) || 2;
          persistCurrentProgram();
        });
        title.appendChild(lbl);
        title.appendChild(sel);
      } else if (item.type === "COND") {
        const lbl = document.createElement("span");
        lbl.textContent = "IF";
        const sel = document.createElement("select");
        sel.className = "cond-sensor-select";
        Object.entries(SENSOR_LABELS).forEach(([k, text]) => {
          const opt = document.createElement("option");
          opt.value = k;
          opt.textContent = text;
          if (item.sensor === k) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener("change", () => {
          item.sensor = sel.value;
          persistCurrentProgram();
        });
        title.appendChild(lbl);
        title.appendChild(sel);
      } else if (item.type === "UNTIL") {
        const lbl = document.createElement("span");
        lbl.textContent = "Until";
        const sel = document.createElement("select");
        sel.className = "until-sensor-select";
        Object.entries(UNTIL_LABELS).forEach(([k, text]) => {
          const opt = document.createElement("option");
          opt.value = k;
          opt.textContent = text;
          if (item.sensor === k) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener("change", () => {
          item.sensor = sel.value;
          persistCurrentProgram();
        });
        title.appendChild(lbl);
        title.appendChild(sel);
      }

      header.appendChild(title);
      header.appendChild(createBlockActionButtons(listArr, index));
      block.appendChild(header);

      const bodyDiv = document.createElement("div");
      bodyDiv.className =
        item.type === "LOOP" ? "loop-body" : item.type === "COND" ? "cond-body" : "until-body";

      item.body.forEach((subItem, subIdx) => {
        const subCmd = typeof subItem === "string" ? subItem : subItem?.cmd;
        const subMeta = COMMAND_META[subCmd] || { label: subCmd, color: "#38bdf8" };
        const subRow = document.createElement("div");
        const isSubExec = isCurrentBlock && subIdx === activeSubExecutionIndex;
        subRow.className = `loop-sub-item${isSubExec ? " is-sub-executing" : ""}`;
        subRow.innerHTML = `
          <div class="queue-item-left">
            <span class="drag-grip" title="Drag to reorder">&#8942;&#8942;</span>
            <span class="cmd-dot" style="background:${subMeta.color};"></span>
            <span>${subMeta.label}</span>
          </div>
        `;
        subRow.appendChild(createBlockActionButtons(item.body, subIdx));
        attachDragReorderHandlers(subRow, item.body, subIdx);
        bodyDiv.appendChild(subRow);
      });

      const addBar = document.createElement("div");
      addBar.className = "loop-add-bar";
      const miniOptions = [
        { cmd: "FORWARD", text: "+Fwd" },
        { cmd: "JUMP", text: "+Jump" },
        { cmd: "LEFT", text: "+Left" },
        { cmd: "RIGHT", text: "+Right" },
        { cmd: "PULSE", text: "+Pulse" }
      ];
      if (levels[currentLevelIndex].allowFunction) {
        if (listTarget !== "F1") miniOptions.push({ cmd: "CALL_F1", text: "+F1" });
        if (listTarget !== "F2") miniOptions.push({ cmd: "CALL_F2", text: "+F2" });
      }

      miniOptions.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "loop-mini-btn";
        btn.textContent = opt.text;
        btn.disabled = isRunning;
        btn.addEventListener("click", () => {
          if (isRunning || item.body.length >= 8) return;
          item.body.push(opt.cmd);
          persistCurrentProgram();
          renderQueue();
          updateStateMonitor();
        });
        addBar.appendChild(btn);
      });

      bodyDiv.appendChild(addBar);
      block.appendChild(bodyDiv);
      attachDragReorderHandlers(block, listArr, index);
      containerEl.appendChild(block);
    }
  });
}

function renderQueue() {
  renderSequenceList(queueListEl, programQueue, "MAIN");
  if (levels[currentLevelIndex].allowFunction) {
    renderSequenceList(f1ListEl, functionF1Body, "F1");
    renderSequenceList(f2ListEl, functionF2Body, "F2");
  }
  btnClearMain.disabled = isRunning || programQueue.length === 0;
  btnClearF1.disabled = isRunning || functionF1Body.length === 0;
  btnClearF2.disabled = isRunning || functionF2Body.length === 0;
  const f1Count = countSequenceBlocks(functionF1Body);
  const f2Count = countSequenceBlocks(functionF2Body);
  f1CountBadgeEl.textContent = `${f1Count} block${f1Count === 1 ? "" : "s"}`;
  f2CountBadgeEl.textContent = `${f2Count} block${f2Count === 1 ? "" : "s"}`;
  const total = countTotalBlocks();
  queueCountLabelEl.textContent = `${total} block${total === 1 ? "" : "s"}`;
}

// =========================================================================
// EXECUTION CONTROLLER (RUN / STEP / VICTORY)
// =========================================================================
function closeVictoryModal() {
  if (victoryModalTimer) {
    clearTimeout(victoryModalTimer);
    victoryModalTimer = null;
  }
  if (victoryModalEl.open) {
    victoryModalEl.close();
  }
}

function openVictoryModal({ level, used, starsEarned, isNewBest }) {
  victoryStarsDisplayEl.innerHTML = "";
  for (let i = 1; i <= 3; i++) {
    const starSpan = document.createElement("span");
    starSpan.className = i <= starsEarned ? "victory-star-earned" : "victory-star-empty";
    starSpan.textContent = i <= starsEarned ? "★" : "☆";
    victoryStarsDisplayEl.appendChild(starSpan);
  }
  victoryStarsDisplayEl.setAttribute("aria-label", `${starsEarned} out of 3 stars earned`);

  victoryHeadlineEl.textContent =
    starsEarned === 3
      ? "3★ Par Mastered!"
      : starsEarned === 2
        ? "2★ Mission Complete!"
        : "1★ Mission Complete!";
  victoryMissionNameEl.textContent = level.title;

  victoryBadgeRowEl.innerHTML = "";
  const addBadge = (text, isGold = false) => {
    const badge = document.createElement("span");
    badge.className = `victory-badge${isGold ? " is-gold" : ""}`;
    badge.textContent = text;
    victoryBadgeRowEl.appendChild(badge);
  };
  if (isNewBest) addBadge("New Personal Best", true);
  if (used <= level.parBlocks) addBadge(used < level.parBlocks ? "Under Par" : "On Par", true);
  if (level.isCustom) addBadge("Custom Level");

  let totalGoals = 0;
  for (let y = 0; y < sim.gridSize; y++) {
    for (let x = 0; x < sim.gridSize; x++) {
      if (sim.boardGrid[y][x].t === 9) totalGoals++;
    }
  }

  victoryStatBlocksEl.textContent = `${used} / ${level.parBlocks}`;
  victoryStatStepsEl.textContent = String(sim.stepsExecuted);
  victoryStatBeaconsEl.textContent = `${sim.activatedGoals.size} / ${totalGoals}`;
  victoryStatTotalStarsEl.textContent = totalStarsLabelEl.textContent;

  const overPar = used - level.parBlocks;
  const hasNextLevel = currentLevelIndex < levels.length - 1;
  if (starsEarned === 3) {
    victoryTipEl.textContent =
      !hasNextLevel && !level.isCustom
        ? "Incredible! You mastered the final curriculum mission on Par. Try building a custom arena in the Level Builder!"
        : `Clean algorithm! You solved this mission within the ${level.parBlocks}-block par target.`;
  } else {
    const unlockedTools = [];
    if (level.allowRepeatUntil) unlockedTools.push("Repeat Until");
    if (level.allowConditional) unlockedTools.push("IF Sensor");
    if (level.allowFunction) unlockedTools.push("Functions F1/F2");
    if (level.allowLoop) unlockedTools.push("Repeat Loops");
    const suggestion =
      unlockedTools.length > 0
        ? `Try condensing repeated moves with ${unlockedTools.join(" or ")} to save ${overPar} block${overPar === 1 ? "" : "s"} for 3★.`
        : `Look for a shorter route to trim ${overPar} block${overPar === 1 ? "" : "s"} and reach the ${level.parBlocks}-block par for 3★.`;
    victoryTipEl.textContent = suggestion;
  }

  btnVictoryNext.hidden = !hasNextLevel;
  if (!victoryModalEl.open) {
    victoryModalEl.showModal();
  }
  if (hasNextLevel) {
    btnVictoryNext.focus();
  } else {
    btnVictoryReview.focus();
  }
}

function handleMissionVictory() {
  const level = levels[currentLevelIndex];
  const used = countTotalBlocks();
  const starsEarned = used <= level.parBlocks ? 3 : used <= level.parBlocks + 2 ? 2 : 1;

  let isNewBest = false;
  if (!level.isCustom) {
    const prevBest = levelStars[level.id] || 0;
    if (starsEarned > prevBest) {
      isNewBest = true;
      levelStars[level.id] = starsEarned;
      saveLevelStars(levelStars);
      populateLevelSelect();
      levelSelectEl.value = currentLevelIndex;
    }
  }

  renderMissionStarBadge();
  renderTotalStarsHeader();
  playSfx("WIN");
  renderer.triggerVictoryConfetti(sim);

  const efficiencyNote =
    starsEarned === 3
      ? `3★ PAR MASTERED (${used}/${level.parBlocks} blocks)!`
      : `${starsEarned}★ SOLVED (${used} blocks vs Par ${level.parBlocks} — try Loops/Functions for 3★!).`;
  setStatus(`Mission Complete! ${efficiencyNote}`, "success", true);

  if (victoryModalTimer) clearTimeout(victoryModalTimer);
  victoryModalTimer = setTimeout(() => {
    victoryModalTimer = null;
    openVictoryModal({ level, used, starsEarned, isNewBest });
  }, 650);
}

function stopExecutionLoop() {
  isRunning = false;
  if (runTimer) {
    clearTimeout(runTimer);
    runTimer = null;
  }
  stepCursor = null;
  btnRun.disabled = false;
  btnStep.disabled = false;
}

function createExecutor() {
  return buildStepExecutor({
    sim,
    programQueue,
    functionF1Body,
    functionF2Body,
    onHighlight: (mainIdx, subIdx, lineNum, target = "MAIN") => {
      activeExecutionTarget = target;
      activeExecutionIndex = mainIdx;
      activeSubExecutionIndex = subIdx;
      if (editorMode === "TEXT" && lineNum > 0) {
        setActiveLine(lineNum, true);
      }
      renderQueue();
    },
    onUpdateUI: updateStateMonitor,
    onStatus: setStatus
  });
}

function runFullProgram() {
  if (editorMode === "TEXT" && !syncTextToBlocks()) {
    setStatus("Syntax error in Python code. Check the red error box.", "error");
    return;
  }
  if (isRunning) return;
  if (programQueue.length === 0) {
    setStatus("Add at least one command block before pressing Run.", "error");
    return;
  }

  resetSimulation();
  stepCursor = createExecutor();
  if (!stepCursor) return;

  isRunning = true;
  btnRun.disabled = true;
  btnStep.disabled = true;
  renderQueue();

  const tick = () => {
    if (!isRunning || !stepCursor) return;
    const outcome = stepCursor();
    if (outcome === "WIN") {
      activeExecutionTarget = "MAIN";
      activeExecutionIndex = -1;
      activeSubExecutionIndex = -1;
      sim.activeStackLabel = "COMPLETE";
      stopExecutionLoop();
      if (editorMode === "TEXT") { syncLineFromCursor(); }
      renderQueue();
      updateStateMonitor();
      handleMissionVictory();
    } else if (outcome === "ERROR") {
      sim.activeStackLabel = "HALTED";
      stopExecutionLoop();
      renderQueue();
      updateStateMonitor();
    } else if (outcome === "DONE") {
      activeExecutionTarget = "MAIN";
      activeExecutionIndex = -1;
      activeSubExecutionIndex = -1;
      sim.activeStackLabel = "FINISHED";
      stopExecutionLoop();
      if (editorMode === "TEXT") { syncLineFromCursor(); }
      renderQueue();
      updateStateMonitor();
      if (checkWinCondition(sim)) {
        handleMissionVictory();
      } else {
        setStatus("Program finished, but not all Beacon Pads are on.", "error");
      }
    } else {
      runTimer = setTimeout(tick, Math.max(110, 440 / sim.execSpeed));
    }
  };

  runTimer = setTimeout(tick, 140);
}

function stepSingleInstruction() {
  if (editorMode === "TEXT" && !syncTextToBlocks()) {
    setStatus("Syntax error in Python code. Check the red error box.", "error");
    return;
  }

  if (isRunning) return;
  if (programQueue.length === 0) {
    setStatus("Add commands first before stepping.", "error");
    return;
  }
  if (!stepCursor) {
    resetSimulation();
    stepCursor = createExecutor();
    if (!stepCursor) return;
  }
  const outcome = stepCursor();
  if (outcome === "WIN") {
    stepCursor = null;
    activeExecutionTarget = "MAIN";
    activeExecutionIndex = -1;
    activeSubExecutionIndex = -1;
    sim.activeStackLabel = "COMPLETE";
    renderQueue();
    updateStateMonitor();
    handleMissionVictory();
  } else if (outcome === "ERROR") {
    stepCursor = null;
    sim.activeStackLabel = "HALTED";
    updateStateMonitor();
  } else if (outcome === "DONE") {
    stepCursor = null;
    activeExecutionTarget = "MAIN";
    activeExecutionIndex = -1;
    activeSubExecutionIndex = -1;
    sim.activeStackLabel = "FINISHED";
    renderQueue();
    updateStateMonitor();
    if (checkWinCondition(sim)) {
      handleMissionVictory();
    } else {
      setStatus("End of program reached — not all Beacon Pads are on.", "error");
    }
  }
}

// =========================================================================
// TEACHER PROGRESS MODAL
// =========================================================================
function openProgressReportModal() {
  let solvedCount = 0;
  let totalStars = 0;
  progressListEl.innerHTML = "";

  CURRICULUM_LEVELS.forEach((lvl) => {
    const stars = levelStars[lvl.id] || 0;
    if (stars > 0) solvedCount++;
    totalStars += stars;

    const row = document.createElement("div");
    row.className = "progress-row";
    row.innerHTML = `
      <span>${lvl.title}</span>
      <span class="${stars > 0 ? "progress-stars-earned" : "progress-stars-none"}">
        ${stars > 0 ? "★".repeat(stars) + "☆".repeat(3 - stars) : "Unsolved"}
      </span>
    `;
    progressListEl.appendChild(row);
  });

  progressSummaryHeaderEl.textContent = `Curriculum Progress: ${solvedCount} / ${CURRICULUM_LEVELS.length} Missions Solved • ${totalStars} / ${CURRICULUM_LEVELS.length * 3} Stars Earned`;
  progressModalEl.classList.add("open");
}

// =========================================================================
// EVENT BINDINGS & BOOTSTRAP
// =========================================================================
const textarea = document.getElementById('codeEditorInput');
const lineNumbers = document.getElementById('lineNumbers');
const activeLine = document.getElementById('activeLine');
const LINE_HEIGHT = 24;
const PADDING_TOP = 10;
let currentHighlightedLine = 1;

function updateLineNumbers() {
  const lineCount = textarea.value.split('\n').length;
  lineNumbers.innerHTML = Array.from({ length: lineCount }, (_, i) => i + 1).join('<br>');
}

function setActiveLine(lineNumber, autoScroll = true) {
  const totalLines = textarea.value.split('\n').length;
  // Clamp between 1 and totalLines
  const targetLine = Math.max(1, Math.min(lineNumber, totalLines));
  currentHighlightedLine = targetLine;

  const lineIndex = targetLine - 1;

  // Auto-scroll the textarea if the executing line goes out of view
  if (autoScroll) {
    const lineTop = PADDING_TOP + (lineIndex * LINE_HEIGHT);
    const lineBottom = lineTop + LINE_HEIGHT;
    const viewTop = textarea.scrollTop;
    const viewBottom = viewTop + textarea.clientHeight;

    if (lineTop < viewTop) {
      textarea.scrollTop = lineTop - PADDING_TOP;
    } else if (lineBottom > viewBottom) {
      textarea.scrollTop = lineBottom - textarea.clientHeight + PADDING_TOP;
    }
  }

  // Position the highlight bar
  const topPosition = PADDING_TOP + (lineIndex * LINE_HEIGHT) - textarea.scrollTop;
  activeLine.style.top = `${topPosition}px`;
}

// Updates highlight based on user's text cursor when not simulating
function syncLineFromCursor() {
  if (isRunning) return;
  const textBeforeCursor = textarea.value.substring(0, textarea.selectionStart);
  const cursorLine = textBeforeCursor.split('\n').length;
  setActiveLine(cursorLine, false);
}

function init() {
  btnModeBlocks.addEventListener("click", () => switchEditorMode("BLOCKS"));
  btnModeText.addEventListener("click", () => switchEditorMode("TEXT"));

  // Support Tab key for 4-space indentation inside the Python textarea
  codeEditorInputEl.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = codeEditorInputEl.selectionStart;
      const end = codeEditorInputEl.selectionEnd;
      codeEditorInputEl.value =
        codeEditorInputEl.value.substring(0, start) +
        "    " +
        codeEditorInputEl.value.substring(end);
      codeEditorInputEl.selectionStart = codeEditorInputEl.selectionEnd = start + 4;
    }
  });

  // Live block-count updates as the user types valid Python lines
  codeEditorInputEl.addEventListener("input", () => {
    syncTextToBlocks();
  });

  // Quick-insert snippet buttons above the editor
  document.querySelectorAll(".snippet-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (isRunning) return;
      const snippet = chip.getAttribute("data-snippet").replace(/\\n/g, "\n");
      const start = codeEditorInputEl.selectionStart;
      const end = codeEditorInputEl.selectionEnd;
      const currentVal = codeEditorInputEl.value;
      const needsNewline = start > 0 && currentVal[start - 1] !== "\n";
      const insertText = (needsNewline ? "\n" : "") + snippet + "\n";

      codeEditorInputEl.value =
        currentVal.substring(0, start) + insertText + currentVal.substring(end);
      codeEditorInputEl.selectionStart = codeEditorInputEl.selectionEnd = start + insertText.length;
      codeEditorInputEl.focus();
      syncTextToBlocks();
    });
  });

  const builderModal = initLevelBuilder({
    copyText: copyToClipboard,
    onLaunchCustomLevel: (customLvl) => {
      const existingIdx = levels.findIndex((l) => l.isCustom);
      let targetIdx;
      if (existingIdx >= 0) {
        levels[existingIdx] = customLvl;
        targetIdx = existingIdx;
      } else {
        levels.push(customLvl);
        targetIdx = levels.length - 1;
      }
      populateLevelSelect();
      loadLevel(targetIdx, true);
    }
  });

  levelSelectEl.addEventListener("change", () => {
    loadLevel(Number(levelSelectEl.value) || 0, true);
  });

  btnPrevLevel.addEventListener("click", () => {
    if (currentLevelIndex > 0) loadLevel(currentLevelIndex - 1, true);
  });
  btnNextLevel.addEventListener("click", () => {
    if (currentLevelIndex < levels.length - 1) loadLevel(currentLevelIndex + 1, true);
  });

  btnMobileHint.addEventListener("click", () => {
    const isOpening = mobileHintPopoverEl.classList.contains("is-hidden");
    mobileHintPopoverEl.classList.toggle("is-hidden", !isOpening);
    btnMobileHint.setAttribute("aria-expanded", String(isOpening));
  });

  document.querySelectorAll("[data-cmd]").forEach((btn) => {
    btn.addEventListener("click", () => addCommand(btn.getAttribute("data-cmd")));
  });

  btnLoopCmd.addEventListener("click", () => addContainerBlock("LOOP"));
  btnCallF1Cmd.addEventListener("click", () => addCommand("CALL_F1"));
  btnCallF2Cmd.addEventListener("click", () => addCommand("CALL_F2"));
  btnCondCmd.addEventListener("click", () => addContainerBlock("COND"));
  btnRepeatUntilCmd.addEventListener("click", () => addContainerBlock("UNTIL"));

  mobileProgramTabEls.forEach((tab) => {
    tab.addEventListener("click", () => setActiveTarget(tab.dataset.programTarget));
  });

  mainSectionEl.addEventListener("click", () => setActiveTarget("MAIN"));
  f1SectionEl.addEventListener("click", () => setActiveTarget("F1"));
  f2SectionEl.addEventListener("click", () => setActiveTarget("F2"));

  btnClearMain.addEventListener("click", (e) => {
    e.stopPropagation();
    clearSection("MAIN");
  });
  btnClearF1.addEventListener("click", (e) => {
    e.stopPropagation();
    clearSection("F1");
  });
  btnClearF2.addEventListener("click", (e) => {
    e.stopPropagation();
    clearSection("F2");
  });

  function setExecutionSpeed(speed) {
    sim.execSpeed = speed;
    document.querySelectorAll(".speed-btn").forEach((b) => {
      b.classList.toggle("active-speed", Number(b.getAttribute("data-speed")) === speed);
    });
    btnMobileSpeed.textContent = `${speed}×`;
  }

  document.querySelectorAll(".speed-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setExecutionSpeed(Number(btn.getAttribute("data-speed")) || 1);
    });
  });

  btnMobileSpeed.addEventListener("click", () => {
    const speeds = [1, 2, 4];
    const next = speeds[(speeds.indexOf(sim.execSpeed) + 1) % speeds.length];
    setExecutionSpeed(next);
  });

  btnRun.addEventListener("click", runFullProgram);
  btnStep.addEventListener("click", stepSingleInstruction);
  btnReset.addEventListener("click", resetSimulation);
  btnClear.addEventListener("click", () => {
    if (isRunning) return;
    programQueue = [];
    functionF1Body = [];
    functionF2Body = [];
    persistCurrentProgram();
    renderQueue();
    resetSimulation();
    if (editorMode === "TEXT") {
      syncBlocksToText();
    }
    setStatus("Program sequence cleared.", "neutral");
  });

  btnRotateLeft.addEventListener("click", () => renderer.rotateCamera(-1));
  btnRotateRight.addEventListener("click", () => renderer.rotateCamera(1));
  btnZoomIn.addEventListener("click", () => renderer.setZoom(renderer.zoom + 0.15));
  btnZoomOut.addEventListener("click", () => renderer.setZoom(renderer.zoom - 0.15));
  btnZoomReset.addEventListener("click", () => renderer.resetView());

  // Settings Modal & Persistence
  function applySettingsUI() {
    setSoundEnabled(userSettings.soundEnabled);
    btnSettingsSound.setAttribute("aria-pressed", String(userSettings.soundEnabled));
    btnSettingsSound.textContent = userSettings.soundEnabled ? "On" : "Muted";

    document.body.classList.toggle("colorblind-mode", userSettings.colorblindMode);
    sim.colorblindMode = userSettings.colorblindMode;
    btnSettingsColorblind.setAttribute("aria-pressed", String(userSettings.colorblindMode));
    btnSettingsColorblind.textContent = userSettings.colorblindMode ? "On" : "Off";
  }

  function openSettingsModal() {
    settingsResetConfirmRowEl.classList.add("is-hidden");
    btnSettingsResetProgress.classList.remove("is-hidden");
    settingsFeedbackEl.textContent = "";
    if (!settingsModalEl.open) settingsModalEl.showModal();
  }

  applySettingsUI();
  btnOpenSettings.addEventListener("click", openSettingsModal);
  btnCloseSettings.addEventListener("click", () => settingsModalEl.close());

  btnSettingsSound.addEventListener("click", () => {
    userSettings.soundEnabled = toggleSound();
    saveSettings(userSettings);
    applySettingsUI();
  });

  btnSettingsColorblind.addEventListener("click", () => {
    userSettings.colorblindMode = !userSettings.colorblindMode;
    saveSettings(userSettings);
    applySettingsUI();
  });

  btnSettingsResetProgress.addEventListener("click", () => {
    btnSettingsResetProgress.classList.add("is-hidden");
    settingsResetConfirmRowEl.classList.remove("is-hidden");
  });

  btnSettingsCancelReset.addEventListener("click", () => {
    settingsResetConfirmRowEl.classList.add("is-hidden");
    btnSettingsResetProgress.classList.remove("is-hidden");
  });

  btnSettingsConfirmReset.addEventListener("click", () => {
    clearProgressData();
    Object.keys(levelStars).forEach((k) => delete levelStars[k]);
    Object.keys(savedPrograms).forEach((k) => delete savedPrograms[k]);
    populateLevelSelect();
    loadLevel(currentLevelIndex, true);
    settingsResetConfirmRowEl.classList.add("is-hidden");
    btnSettingsResetProgress.classList.remove("is-hidden");
    settingsFeedbackEl.textContent = "All saved stars and programs have been deleted.";
  });

  // Mobile Offscreen Navigation Drawer (<dialog> + scroll-snap)
  const drawerScroller = mobileDrawerEl.querySelector(".Drawer-scroller");
  const drawerSheet = mobileDrawerEl.querySelector(".Drawer-sheet");

  async function openMobileDrawer() {
    if (mobileDrawerEl.open) return;
    mobileDrawerEl.showModal();
    if (!CSS.supports("scroll-initial-target", "nearest")) {
      drawerScroller.scrollTo({ left: 0, behavior: "instant" });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
    drawerScroller.scrollTo({ left: drawerSheet.offsetWidth, behavior: "auto" });
  }

  function closeMobileDrawer() {
    if (!mobileDrawerEl.open) return;
    drawerScroller.scrollTo({ left: 0, behavior: "auto" });
  }

  function closeMobileDrawerImmediate() {
    if (!mobileDrawerEl.open) return;
    mobileDrawerEl.close();
    btnMobileMenu.setAttribute("aria-expanded", "false");
  }

  const drawerVisibleThreshold = 1 / Math.max(320, window.innerWidth);
  const drawerObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      if (entry.intersectionRatio < drawerVisibleThreshold && mobileDrawerEl.open) {
        mobileDrawerEl.close();
        btnMobileMenu.setAttribute("aria-expanded", "false");
      } else if (entry.intersectionRatio >= 0.99 && mobileDrawerEl.open) {
        btnMobileMenu.setAttribute("aria-expanded", "true");
      }
    },
    { root: mobileDrawerEl, threshold: [drawerVisibleThreshold, 1] }
  );
  drawerObserver.observe(drawerSheet);

  if (!CSS.supports("animation-timeline: scroll()")) {
    drawerScroller.addEventListener("scroll", () => {
      const w = Math.max(1, drawerSheet.offsetWidth);
      const ratio = Math.min(1, Math.max(0, drawerScroller.scrollLeft / w));
      mobileDrawerEl.style.setProperty("--drawer-backdrop", String(ratio));
    });
  }

  btnMobileMenu.addEventListener("click", openMobileDrawer);
  btnCloseMobileDrawer.addEventListener("click", closeMobileDrawer);
  mobileDrawerEl.addEventListener("click", (e) => {
    if (!drawerSheet.contains(e.target)) closeMobileDrawer();
  });
  mobileDrawerEl.addEventListener("cancel", (e) => {
    if (e.cancelable) {
      e.preventDefault();
      closeMobileDrawer();
    }
  });

  btnDrawerStars.addEventListener("click", () => {
    closeMobileDrawerImmediate();
    openProgressReportModal();
  });
  btnDrawerBuilder.addEventListener("click", () => {
    closeMobileDrawerImmediate();
    btnOpenBuilderEl.click();
  });
  btnDrawerGuide.addEventListener("click", () => {
    closeMobileDrawerImmediate();
    guideModalEl.classList.add("open");
  });
  btnDrawerSettings.addEventListener("click", () => {
    closeMobileDrawerImmediate();
    openSettingsModal();
  });

  btnOpenGuide.addEventListener("click", () => guideModalEl.classList.add("open"));
  btnCloseGuide.addEventListener("click", () => guideModalEl.classList.remove("open"));

  btnStarsReport.addEventListener("click", openProgressReportModal);
  btnCloseProgress.addEventListener("click", () => progressModalEl.classList.remove("open"));
  btnCloseVictory.addEventListener("click", closeVictoryModal);
  btnVictoryReview.addEventListener("click", closeVictoryModal);
  btnVictoryReplay.addEventListener("click", () => {
    closeVictoryModal();
    runFullProgram();
  });
  btnVictoryNext.addEventListener("click", () => {
    closeVictoryModal();
    if (currentLevelIndex < levels.length - 1) {
      loadLevel(currentLevelIndex + 1, true);
    }
  });

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const isOutsideDialog = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dlg) => {
      let pressedOutside = false;
      dlg.addEventListener("pointerdown", (e) => {
        pressedOutside = isOutsideDialog(e, dlg);
      });
      dlg.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutsideDialog(e, dlg)) dlg.close();
      });
    });
  }
  btnCopyProgressReport.addEventListener("click", async () => {
    const lines = CURRICULUM_LEVELS.map((l) => {
      const s = levelStars[l.id] || 0;
      return `${l.title}: ${s > 0 ? "★".repeat(s) + "☆".repeat(3 - s) : "Unsolved"}`;
    });
    const report = `DroneLogic Progress Report\n${progressSummaryHeaderEl.textContent}\n\n${lines.join("\n")}`;
    const ok = await copyToClipboard(report);
    if (ok) {
      btnCopyProgressReport.textContent = "✓ Report Copied!";
      setTimeout(() => {
        btnCopyProgressReport.textContent = "Copy Teacher Check-Off Report";
      }, 1800);
    }
  });

  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (victoryModalEl.open || settingsModalEl.open || mobileDrawerEl.open) return;
    if (
      builderModal.isOpen() ||
      guideModalEl.classList.contains("open") ||
      progressModalEl.classList.contains("open")
    ) {
      if (e.key === "Escape") {
        builderModal.close();
        guideModalEl.classList.remove("open");
        progressModalEl.classList.remove("open");
      }
      return;
    }

    if (e.key === "1") addCommand("FORWARD");
    else if (e.key === "2") addCommand("JUMP");
    else if (e.key === "3") addCommand("LEFT");
    else if (e.key === "4") addCommand("RIGHT");
    else if (e.key === "5") addCommand("PULSE");
    else if (e.key.toLowerCase() === "q") renderer.rotateCamera(-1);
    else if (e.key.toLowerCase() === "e") renderer.rotateCamera(1);
    else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      runFullProgram();
    } else if (e.key.toLowerCase() === "s") {
      stepSingleInstruction();
    } else if (e.key.toLowerCase() === "r") {
      resetSimulation();
    }
  });

  window.addEventListener("resize", () => renderer.resize());
  if ("ResizeObserver" in window && isoCanvasEl.parentElement) {
    new ResizeObserver(() => renderer.resize()).observe(isoCanvasEl.parentElement);
  }

  populateLevelSelect();
  renderer.resize();
  loadLevel(0, true);

  function frameLoop(timestamp) {
    updateRoverTween(sim.rover, timestamp);
    renderer.render(sim, timestamp);
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);

  // Sync scrolling between textarea and line numbers
  textarea.addEventListener('scroll', () => {
    lineNumbers.scrollTop = textarea.scrollTop;
    setActiveLine(currentHighlightedLine, false);
  });

  // Recalculate lines on input
  textarea.addEventListener('input', () => {
    updateLineNumbers();
    syncLineFromCursor();
  });
  
  // Update highlight when clicking or navigating with arrow keys
  textarea.addEventListener('click', syncLineFromCursor);
  textarea.addEventListener('keyup', syncLineFromCursor);
  textarea.addEventListener('focus', syncLineFromCursor);

  // Initialize on load
  updateLineNumbers();
  setActiveLine(1, false);
}

window.addEventListener("DOMContentLoaded", init);
