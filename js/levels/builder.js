export function initLevelBuilder({ onLaunchCustomLevel, copyText }) {
  const builderModalEl = document.getElementById("builderModal");
  const btnOpenBuilder = document.getElementById("btnOpenBuilder");
  const btnCloseBuilder = document.getElementById("btnCloseBuilder");
  const builderGridSizeEl = document.getElementById("builderGridSize");
  const builderGridEl = document.getElementById("builderGrid");
  const brushPaletteEl = document.getElementById("brushPalette");
  const elevationBarEl = document.getElementById("editorElevationBar");
  const builderTitleInputEl = document.getElementById("builderTitleInput");
  const builderParInputEl = document.getElementById("builderParInput");
  const builderStartDirEl = document.getElementById("builderStartDir");
  const builderShareInputEl = document.getElementById("builderShareInput");
  const btnCopyShareCode = document.getElementById("btnCopyShareCode");
  const btnImportShareCode = document.getElementById("btnImportShareCode");
  const btnPlayCustomLevel = document.getElementById("btnPlayCustomLevel");
  const btnResetBuilderGrid = document.getElementById("btnResetBuilderGrid");
  const builderFeedbackEl = document.getElementById("builderFeedback");

  const state = {
    size: 6,
    brush: "0",
    elevation: 0,
    title: "My Custom Arena",
    parBlocks: 5,
    start: { x: 0, y: 5, dir: 1 },
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 9, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0]
    ]
  };

  function getCellBadgeInfo(code) {
    const num = Number(code) || 0;
    const h = Math.floor(num / 10);
    const t = num % 10;
    const zTag = h > 0 && t !== 2 ? `Z${h}` : "";

    if (t === 1) return { icon: "🪨", zTag, label: `Rock Wall (${zTag || "Z0"})`, bg: "#334155" };
    if (t === 2) return { icon: "⬛", zTag: "", label: "Chasm Pit", bg: "#020617" };
    if (t === 3) return { icon: "💠", zTag, label: `Cyan Sensor (${zTag || "Z0"})`, bg: "#164e63" };
    if (t === 4) return { icon: "🔑", zTag, label: `Keycard (${zTag || "Z0"})`, bg: "#713f12" };
    if (t === 5) return { icon: "🚫", zTag, label: `Laser Gate (${zTag || "Z0"})`, bg: "#7f1d1d" };
    if (t === 6) return { icon: "🌀", zTag, label: `Teleporter (${zTag || "Z0"})`, bg: "#581c87" };
    if (t === 9) return { icon: "📡", zTag, label: `Beacon (${zTag || "Z0"})`, bg: "#065f46" };
    if (h === 1) return { icon: "Z1", zTag: "", label: "Terrace Z1", bg: "#1e3a5f" };
    if (h >= 2) return { icon: "Z2", zTag: "", label: "High Terrace Z2", bg: "#1d4ed8" };
    return { icon: "·", zTag: "", label: "Floor Z0", bg: "#1e293b" };
  }

  function encodeShareCode() {
    const payload = {
      t: (builderTitleInputEl.value || "Custom Arena").trim().slice(0, 32),
      p: Math.max(1, Math.min(20, Number(builderParInputEl.value) || 5)),
      s: [state.start.x, state.start.y, Number(builderStartDirEl.value) || 0],
      g: state.grid
    };
    return "DRONE1:" + btoa(encodeURIComponent(JSON.stringify(payload)));
  }

  function decodeShareCode(rawStr) {
    const cleaned = (rawStr || "").trim();
    const prefix = cleaned.startsWith("DRONE1:") ? "DRONE1:" : cleaned.startsWith("ROVER1:") ? "ROVER1:" : null;
    if (!prefix) {
      throw new Error("Invalid code format — expected a code starting with DRONE1:");
    }
    const parsed = JSON.parse(decodeURIComponent(atob(cleaned.slice(prefix.length))));
    if (!parsed || !Array.isArray(parsed.g) || parsed.g.length < 3 || parsed.g.length > 12) {
      throw new Error("Corrupted level grid data.");
    }
    const n = parsed.g.length;
    const validGrid = parsed.g.map((row) => {
      if (!Array.isArray(row) || row.length !== n) throw new Error("Invalid grid dimensions.");
      return row.map((v) => (Number.isFinite(Number(v)) ? Number(v) : 0));
    });
    const sx = Math.max(0, Math.min(n - 1, Number(parsed.s?.[0]) || 0));
    const sy = Math.max(0, Math.min(n - 1, Number(parsed.s?.[1]) || 0));
    const sdir = Math.max(0, Math.min(3, Number(parsed.s?.[2]) || 0));
    return {
      title: String(parsed.t || "Shared Challenge").slice(0, 32),
      size: n,
      parBlocks: Math.max(1, Math.min(20, Number(parsed.p) || 5)),
      start: { x: sx, y: sy, dir: sdir },
      grid: validGrid
    };
  }

  const modalCardEl = builderModalEl.querySelector(".modal-card");

  function renderGrid() {
    const n = state.size || 6;
    if (modalCardEl) {
      modalCardEl.style.setProperty("--builder-grid-size", String(n));
    }
    builderGridEl.innerHTML = "";
    builderGridEl.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    const dirArrows = ["↑", "→", "↓", "←"];
    const dirIdx = Number(builderStartDirEl.value) || 0;

    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const code = state.grid[y][x];
        const info = getCellBadgeInfo(code);
        const isStart = state.start.x === x && state.start.y === y;

        const cellBtn = document.createElement("button");
        cellBtn.type = "button";
        cellBtn.className = `b-cell${isStart ? " start-cell" : ""}`;
        cellBtn.style.backgroundColor = info.bg;
        cellBtn.style.position = "relative";
        cellBtn.style.fontSize = n >= 8 ? "0.62rem" : "0.72rem";
        cellBtn.title = `(${x}, ${y}) — ${info.label}`;

        const zBadgeHtml = info.zTag ? `<span class="editor-cell-z-badge">${info.zTag}</span>` : "";

        cellBtn.innerHTML = isStart
          ? `${zBadgeHtml}<span>🤖${dirArrows[dirIdx]}</span><span class="b-cell-sub">${info.icon}</span>`
          : `${zBadgeHtml}<span>${info.icon}</span>${n <= 8 ? `<span class="b-cell-coord">${x},${y}</span>` : ""}`;

        cellBtn.addEventListener("click", () => {
          if (state.brush === "START") {
            state.start = { x, y, dir: Number(builderStartDirEl.value) || 0 };
            const rawCell = Number(state.grid[y][x]) || 0;
            const existingType = rawCell % 10;
            // Convert walls/pits to floor, keep sensors/items, and apply selected elevation
            const safeType = existingType === 1 || existingType === 2 ? 0 : existingType;
            state.grid[y][x] = state.elevation * 10 + safeType;
          } else {
            const rawBrush = Number(state.brush);
            const baseType = rawBrush % 10;
            // If user picked a legacy 10/20 terrace brush directly, honor its height; otherwise use state.elevation
            const targetZ = rawBrush >= 10 ? Math.floor(rawBrush / 10) : state.elevation;
            const newCode = baseType === 2 ? 2 : targetZ * 10 + baseType;

            if (state.start.x === x && state.start.y === y && (baseType === 1 || baseType === 2)) {
              builderFeedbackEl.textContent = "Cannot place a wall or pit directly under the Drone's start!";
              return;
            }
            state.grid[y][x] = newCode;
          }
          builderShareInputEl.value = encodeShareCode();
          builderFeedbackEl.textContent = "";
          renderGrid();
        });

        builderGridEl.appendChild(cellBtn);
      }
    }
    builderShareInputEl.value = encodeShareCode();
  }

  function launchCustomLevel() {
    const hasGoal = state.grid.some((row) => row.some((c) => Number(c) % 10 === 9));
    if (!hasGoal) {
      builderFeedbackEl.textContent = "Place at least one Beacon Goal (📡) on the grid first!";
      return;
    }

    const cleanTitle = (builderTitleInputEl.value || "Sandbox").trim();
    const customLvl = {
      id: 999,
      isCustom: true,
      title: `Custom: ${cleanTitle}`,
      parBlocks: Math.max(1, Math.min(20, Number(builderParInputEl.value) || 5)),
      allowLoop: true,
      allowFunction: true,
      allowConditional: true,
      allowRepeatUntil: true,
      hint: "Custom Sandbox Challenge! Use any loops, functions, or sensors to activate all Beacon Pads.",
      start: {
        x: state.start.x,
        y: state.start.y,
        dir: Number(builderStartDirEl.value) || 0
      },
      grid: state.grid.map((r) => [...r])
    };

    builderModalEl.classList.remove("open");
    onLaunchCustomLevel(customLvl);
  }

  btnOpenBuilder.addEventListener("click", () => {
    renderGrid();
    builderModalEl.classList.add("open");
  });

  btnCloseBuilder.addEventListener("click", () => builderModalEl.classList.remove("open"));

  // Elevation selector buttons (Z0 Ground / Z1 Terrace / Z2 High)
  if (elevationBarEl) {
    elevationBarEl.querySelectorAll(".elev-btn").forEach((eBtn) => {
      eBtn.addEventListener("click", () => {
        state.elevation = Number(eBtn.getAttribute("data-z")) || 0;
        elevationBarEl.querySelectorAll(".elev-btn").forEach((x) => x.classList.remove("active"));
        eBtn.classList.add("active");
      });
    });
  }

  brushPaletteEl.querySelectorAll(".brush-btn").forEach((bBtn) => {
    bBtn.addEventListener("click", () => {
      state.brush = bBtn.getAttribute("data-brush");
      brushPaletteEl.querySelectorAll(".brush-btn").forEach((x) => x.classList.remove("active-brush"));
      bBtn.classList.add("active-brush");

      // Sync elevation bar if user clicks a legacy 10/20 terrace brush button
      const numericBrush = Number(state.brush);
      if (Number.isFinite(numericBrush) && numericBrush >= 10 && elevationBarEl) {
        state.elevation = Math.floor(numericBrush / 10);
        elevationBarEl.querySelectorAll(".elev-btn").forEach((x) => {
          x.classList.toggle("active", Number(x.getAttribute("data-z")) === state.elevation);
        });
      }
    });
  });

  builderTitleInputEl.addEventListener("input", () => {
    builderShareInputEl.value = encodeShareCode();
  });
  builderParInputEl.addEventListener("change", () => {
    builderShareInputEl.value = encodeShareCode();
  });
  builderStartDirEl.addEventListener("change", renderGrid);

  builderGridSizeEl.addEventListener("change", () => {
    const newSize = Math.max(4, Math.min(10, Number(builderGridSizeEl.value) || 6));
    const nextGrid = Array.from({ length: newSize }, (_, y) =>
      Array.from({ length: newSize }, (_, x) =>
        state.grid[y] && state.grid[y][x] !== undefined ? state.grid[y][x] : 0
      )
    );
    state.size = newSize;
    state.grid = nextGrid;
    state.start.x = Math.min(state.start.x, newSize - 1);
    state.start.y = Math.min(state.start.y, newSize - 1);
    renderGrid();
  });

  btnResetBuilderGrid.addEventListener("click", () => {
    const n = Number(builderGridSizeEl.value) || 6;
    state.size = n;
    state.grid = Array.from({ length: n }, () => Array(n).fill(0));
    state.grid[Math.min(1, n - 1)][Math.max(1, n - 2)] = 9;
    state.start = { x: 0, y: n - 1, dir: 1 };
    builderStartDirEl.value = "1";
    renderGrid();
  });

  btnCopyShareCode.addEventListener("click", async () => {
    const ok = await copyText(builderShareInputEl.value);
    builderFeedbackEl.textContent = ok ? "Share code copied to clipboard!" : "Select and copy the code manually.";
  });

  btnImportShareCode.addEventListener("click", () => {
    try {
      const imported = decodeShareCode(builderShareInputEl.value);
      state.title = imported.title;
      state.size = imported.size;
      state.parBlocks = imported.parBlocks;
      state.start = imported.start;
      state.grid = imported.grid;
      builderGridSizeEl.value = String(imported.size);
      builderTitleInputEl.value = imported.title;
      builderParInputEl.value = String(imported.parBlocks);
      builderStartDirEl.value = String(imported.start.dir);
      renderGrid();
      builderFeedbackEl.textContent = `Loaded "${imported.title}" (${imported.size}×${imported.size})! Click Play Custom Level.`;
    } catch (err) {
      builderFeedbackEl.textContent = err.message || "Could not parse level code.";
    }
  });

  btnPlayCustomLevel.addEventListener("click", launchCustomLevel);

  return {
    close: () => builderModalEl.classList.remove("open"),
    isOpen: () => builderModalEl.classList.contains("open")
  };
}