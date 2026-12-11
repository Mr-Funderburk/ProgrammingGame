import { DIRECTIONS } from "../levels/curriculum.js";

const DEFAULT_ZOOM = 1.3;

export class IsometricRenderer {
  constructor(canvasEl, onZoomChange) {
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext("2d");
    this.onZoomChange = onZoomChange;

    this.zoom = DEFAULT_ZOOM;
    this.viewRotation = 0; // 0 = 0°, 1 = 90° CW, 2 = 180°, 3 = 270° CW
    this.panOffsetX = 0;
    this.panOffsetY = 0;

    this.isPanning = false;
    this.panStartX = 0;
    this.panStartY = 0;
    this.panInitialX = 0;
    this.panInitialY = 0;

    this.confettiParticles = [];
    this.confettiLastTime = 0;

    this.bindCameraControls();
  }

  setZoom(newZoom) {
    this.zoom = Math.max(0.65, Math.min(3.25, Number(newZoom.toFixed(2))));
    if (this.onZoomChange) this.onZoomChange(this.zoom);
  }

  rotateCamera(deltaSteps) {
    this.viewRotation = (((this.viewRotation + deltaSteps) % 4) + 4) % 4;
  }

  resetView() {
    this.panOffsetX = 0;
    this.panOffsetY = 0;
    this.viewRotation = 0;
    this.setZoom(DEFAULT_ZOOM);
  }

  clampPanOffset() {
    const maxPanX = (this.canvas.clientWidth || 480) * 0.65 * Math.max(1, this.zoom);
    const maxPanY = (this.canvas.clientHeight || 360) * 0.65 * Math.max(1, this.zoom);
    this.panOffsetX = Math.max(-maxPanX, Math.min(maxPanX, this.panOffsetX));
    this.panOffsetY = Math.max(-maxPanY, Math.min(maxPanY, this.panOffsetY));
  }

  bindCameraControls() {
    this.canvas.parentElement.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        this.setZoom(this.zoom + (e.deltaY < 0 ? 0.1 : -0.1));
      },
      { passive: false }
    );

    this.canvas.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      this.isPanning = true;
      this.panStartX = e.clientX;
      this.panStartY = e.clientY;
      this.panInitialX = this.panOffsetX;
      this.panInitialY = this.panOffsetY;
      this.canvas.classList.add("is-panning");
    });

    window.addEventListener("mousemove", (e) => {
      if (!this.isPanning) return;
      this.panOffsetX = this.panInitialX + (e.clientX - this.panStartX);
      this.panOffsetY = this.panInitialY + (e.clientY - this.panStartY);
      this.clampPanOffset();
    });

    window.addEventListener("mouseup", () => {
      if (!this.isPanning) return;
      this.isPanning = false;
      this.canvas.classList.remove("is-panning");
    });

    this.canvas.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        this.isPanning = true;
        this.panStartX = e.touches[0].clientX;
        this.panStartY = e.touches[0].clientY;
        this.panInitialX = this.panOffsetX;
        this.panInitialY = this.panOffsetY;
        this.canvas.classList.add("is-panning");
      },
      { passive: true }
    );

    this.canvas.addEventListener(
      "touchmove",
      (e) => {
        if (!this.isPanning || e.touches.length !== 1) return;
        if (e.cancelable) e.preventDefault();
        this.panOffsetX = this.panInitialX + (e.touches[0].clientX - this.panStartX);
        this.panOffsetY = this.panInitialY + (e.touches[0].clientY - this.panStartY);
        this.clampPanOffset();
      },
      { passive: false }
    );

    this.canvas.addEventListener("touchend", () => {
      this.isPanning = false;
      this.canvas.classList.remove("is-panning");
    });
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(200, Math.round(rect.width * dpr));
    this.canvas.height = Math.max(150, Math.round(rect.height * dpr));
  }

  getIsoMetrics(gridSize) {
    const n = gridSize || 6;
    const width = this.canvas.clientWidth || 480;
    const height = this.canvas.clientHeight || 360;
    const scaleFactor = (6 / n) * this.zoom;
    const tileW = Math.min(width / 7.9, height / 5.1) * scaleFactor;
    const tileH = tileW * 0.52;
    const originX = width * 0.5 + this.panOffsetX;
    const originY = height * 0.5 - ((n - 1) * tileH) * 0.5 + tileH * 0.15 + this.panOffsetY;
    return { n, width, height, tileW, tileH, originX, originY };
  }

  rotateGridCoord(gx, gy, n) {
    const maxIdx = n - 1;
    const rot = this.viewRotation;
    if (rot === 1) return { x: maxIdx - gy, y: gx };
    if (rot === 2) return { x: maxIdx - gx, y: maxIdx - gy };
    if (rot === 3) return { x: gy, y: maxIdx - gx };
    return { x: gx, y: gy };
  }

  rotateDirectionVector(dx, dy) {
    const rot = this.viewRotation;
    if (rot === 1) return { dx: -dy, dy: dx };
    if (rot === 2) return { dx: -dx, dy: -dy };
    if (rot === 3) return { dx: dy, dy: -dx };
    return { dx, dy };
  }

  gridToIso(gx, gy, m) {
    const r = this.rotateGridCoord(gx, gy, m.n);
    return {
      x: m.originX + (r.x - r.y) * (m.tileW * 0.5),
      y: m.originY + (r.x + r.y) * (m.tileH * 0.5)
    };
  }

  render(simState, timestamp) {
    const { boardGrid, gridSize, rover, activatedGoals, hasKeycard } = simState;
    if (!boardGrid || !boardGrid.length) return;
    this.colorblindMode = Boolean(simState.colorblindMode);

    const m = this.getIsoMetrics(gridSize);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const ctx = this.ctx;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Subtle background coordinate grid
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
    ctx.lineWidth = 1;
    for (let i = -2; i <= m.n + 2; i++) {
      const p1 = this.gridToIso(i, -2, m);
      const p2 = this.gridToIso(i, m.n + 2, m);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      const q1 = this.gridToIso(-2, i, m);
      const q2 = this.gridToIso(m.n + 2, i, m);
      ctx.beginPath();
      ctx.moveTo(q1.x, q1.y);
      ctx.lineTo(q2.x, q2.y);
      ctx.stroke();
    }
    ctx.restore();

    const renderables = [];
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        const rotPos = this.rotateGridCoord(x, y, gridSize);
        const cell = boardGrid[y][x];
        // Give tall walls a slight depth boost so the drone can pass behind them cleanly
        const wallBoost = cell.t === 1 ? 0.6 : 0;
        renderables.push({
          type: "tile",
          gx: x,
          gy: y,
          cell,
          depth: rotPos.x + rotPos.y + wallBoost
        });
      }
    }

    const rotVisual = this.rotateGridCoord(rover.visualX, rover.visualY, gridSize);
    const rotTarget = this.rotateGridCoord(rover.x, rover.y, gridSize);
    const roverDepth = Math.max(rotVisual.x + rotVisual.y, rotTarget.x + rotTarget.y) + 0.55;

    renderables.push({
      type: "rover",
      depth: roverDepth
    });

    renderables.sort((a, b) => a.depth - b.depth);

    for (const item of renderables) {
      if (item.type === "tile") {
        this.drawIsoTile(item.gx, item.gy, item.cell, m, timestamp, activatedGoals, hasKeycard, boardGrid);
      } else {
        this.drawIsoRover(rover, m, timestamp);
      }
    }

    this.drawConfetti(timestamp);
    this.drawCompassLabels(m);
  }

  drawIsoTile(gx, gy, cell, m, timestamp, activatedGoals, hasKeycard, boardGrid) {
    const ctx = this.ctx;
    const center = this.gridToIso(gx, gy, m);
    const halfW = m.tileW * 0.5;
    const halfH = m.tileH * 0.5;
    const levelLift = cell.h * (m.tileH * 0.48);

    // Connected Chasm Pit (t = 2) with pulsing red perimeter on exposed edges
    if (cell.t === 2) {
      const n = boardGrid.length;
      const isPitAt = (x, y) => x >= 0 && x < n && y >= 0 && y < n && boardGrid[y][x].t === 2;
      const baseDepth = m.tileH * 0.32;

      const pN = this.gridToIso(gx, gy, m);
      const pE = this.gridToIso(gx + 1, gy, m);
      const pS = this.gridToIso(gx + 1, gy + 1, m);
      const pW = this.gridToIso(gx, gy + 1, m);

      const offX = center.x - (pN.x + pS.x) * 0.5;
      const offY = center.y - (pN.y + pS.y) * 0.5;
      const vN = { x: pN.x + offX, y: pN.y + offY };
      const vE = { x: pE.x + offX, y: pE.y + offY };
      const vS = { x: pS.x + offX, y: pS.y + offY };
      const vW = { x: pW.x + offX, y: pW.y + offY };

      const edges = [
        { a: vN, b: vE, connected: isPitAt(gx, gy - 1) },
        { a: vE, b: vS, connected: isPitAt(gx + 1, gy) },
        { a: vS, b: vW, connected: isPitAt(gx, gy + 1) },
        { a: vW, b: vN, connected: isPitAt(gx - 1, gy) }
      ];

      const exposedEdges = edges.filter((e) => !e.connected);

      ctx.save();

      // Extrude exposed front-facing edges down by baseDepth to match the floor slab
      exposedEdges.forEach(({ a, b }) => {
        const midY = (a.y + b.y) * 0.5;
        if (midY > center.y) {
          const isLeftSide = (a.x + b.x) * 0.5 < center.x;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.lineTo(b.x, b.y + baseDepth);
          ctx.lineTo(a.x, a.y + baseDepth);
          ctx.closePath();
          ctx.fillStyle = isLeftSide ? "#070b14" : "#0b1120";
          ctx.fill();
        }
      });

      // Solid abyss top fill
      ctx.beginPath();
      ctx.moveTo(vN.x, vN.y);
      ctx.lineTo(vE.x, vE.y);
      ctx.lineTo(vS.x, vS.y);
      ctx.lineTo(vW.x, vW.y);
      ctx.closePath();
      ctx.fillStyle = "rgba(2, 6, 23, 0.94)";
      ctx.fill();
      ctx.strokeStyle = "rgba(2, 6, 23, 0.94)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Draw glowing pulsing red hazard border ONLY on edges not connected to another pit
      if (exposedEdges.length > 0) {
        const breathe = 0.5 + 0.5 * Math.sin(timestamp * 0.0045);
        ctx.lineCap = "round";

        // Subtle, thin outer glow pass
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.14 + breathe * 0.22})`;
        ctx.lineWidth = 1.8 + breathe * 0.8;
        ctx.beginPath();
        exposedEdges.forEach(({ a, b }) => {
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        });
        ctx.stroke();

        // Hairline core hazard laser line
        ctx.strokeStyle = `rgba(248, 113, 113, ${0.55 + breathe * 0.35})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        exposedEdges.forEach(({ a, b }) => {
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        });
        ctx.stroke();
      }

      ctx.restore();
      return;
    }

    const topY = center.y - levelLift;
    const baseDepth = m.tileH * 0.32 + levelLift;

    let topFill = (gx + gy) % 2 === 0 ? "#1e293b" : "#243247";
    let leftFill = "#0f172a";
    let rightFill = "#172033";
    if (cell.h === 1) {
      topFill = (gx + gy) % 2 === 0 ? "#1f3a4d" : "#25445a";
      leftFill = "#0e2230";
      rightFill = "#153042";
    } else if (cell.h >= 2) {
      topFill = (gx + gy) % 2 === 0 ? "#284b63" : "#2f5773";
      leftFill = "#132938";
      rightFill = "#1b384c";
    }

    // Left extrusion
    ctx.beginPath();
    ctx.moveTo(center.x - halfW, topY);
    ctx.lineTo(center.x, topY + halfH);
    ctx.lineTo(center.x, topY + halfH + baseDepth);
    ctx.lineTo(center.x - halfW, topY + baseDepth);
    ctx.closePath();
    ctx.fillStyle = leftFill;
    ctx.fill();

    // Right extrusion
    ctx.beginPath();
    ctx.moveTo(center.x + halfW, topY);
    ctx.lineTo(center.x, topY + halfH);
    ctx.lineTo(center.x, topY + halfH + baseDepth);
    ctx.lineTo(center.x + halfW, topY + baseDepth);
    ctx.closePath();
    ctx.fillStyle = rightFill;
    ctx.fill();

    // Top diamond
    ctx.beginPath();
    ctx.moveTo(center.x, topY - halfH);
    ctx.lineTo(center.x + halfW, topY);
    ctx.lineTo(center.x, topY + halfH);
    ctx.lineTo(center.x - halfW, topY);
    ctx.closePath();
    ctx.fillStyle = topFill;
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();

    if (cell.h > 0 && cell.t === 0) {
      ctx.fillStyle = "rgba(125, 211, 252, 0.65)";
      ctx.font = `700 ${Math.max(8, Math.round(m.tileW * 0.14))}px 'JetBrains Mono', monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`Z${cell.h}`, center.x, topY);
    }

    if (cell.t === 1) {
      this.drawIsoWallBlock(center.x, topY, m);
    } else if (cell.t === 9) {
      const active = activatedGoals.has(`${gx},${gy}`);
      const pulse = 0.5 + 0.5 * Math.sin(timestamp * 0.006);
      ctx.save();
      if (active) {
        // Illuminate the full tile surface and border so the glow remains obvious even under the drone
        ctx.beginPath();
        ctx.moveTo(center.x, topY - halfH);
        ctx.lineTo(center.x + halfW, topY);
        ctx.lineTo(center.x, topY + halfH);
        ctx.lineTo(center.x - halfW, topY);
        ctx.closePath();
        const cb = this.colorblindMode;
        ctx.fillStyle = `rgba(${cb ? "14, 165, 233" : "16, 185, 129"}, ${0.22 + pulse * 0.12})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${cb ? "125, 211, 252" : "110, 231, 183"}, ${0.65 + pulse * 0.3})`;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Wide radial aura on the pad plane
        ctx.save();
        ctx.translate(center.x, topY);
        ctx.scale(1, halfH / halfW);
        const haloRadius = m.tileW * (0.45 + pulse * 0.06);
        const halo = ctx.createRadialGradient(0, 0, m.tileW * 0.06, 0, 0, haloRadius);
        halo.addColorStop(0, cb ? "rgba(186, 230, 253, 0.88)" : "rgba(167, 243, 208, 0.85)");
        halo.addColorStop(0.45, `rgba(${cb ? "56, 189, 248" : "52, 211, 153"}, ${0.48 + pulse * 0.2})`);
        halo.addColorStop(1, `rgba(${cb ? "14, 165, 233" : "16, 185, 129"}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Energized pad & bright center core with bloom
        ctx.shadowColor = cb ? "#38bdf8" : "#34d399";
        ctx.shadowBlur = 16 + pulse * 8;
        ctx.beginPath();
        ctx.ellipse(center.x, topY, m.tileW * 0.28, m.tileH * 0.28, 0, 0, Math.PI * 2);
        ctx.fillStyle = cb ? "#0284c7" : "#10b981";
        ctx.fill();
        ctx.strokeStyle = cb ? "#e0f2fe" : "#d1fae5";
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.shadowBlur = 10 + pulse * 6;
        ctx.beginPath();
        ctx.ellipse(center.x, topY, m.tileW * 0.14, m.tileH * 0.14, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${cb ? "224, 242, 254" : "236, 253, 245"}, ${0.8 + pulse * 0.2})`;
        ctx.fill();

        // Upward beacon light column
        ctx.shadowBlur = 0;
        const beamH = m.tileH * 0.95;
        const beamW = m.tileW * 0.2;
        const beamGrad = ctx.createLinearGradient(center.x, topY, center.x, topY - beamH);
        const beamRgb = this.colorblindMode ? "56, 189, 248" : "110, 231, 183";
        beamGrad.addColorStop(0, `rgba(${beamRgb}, ${0.34 + pulse * 0.14})`);
        beamGrad.addColorStop(1, `rgba(${beamRgb}, 0)`);
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(center.x - beamW, topY);
        ctx.lineTo(center.x + beamW, topY);
        ctx.lineTo(center.x + beamW * 0.55, topY - beamH);
        ctx.lineTo(center.x - beamW * 0.55, topY - beamH);
        ctx.closePath();
        ctx.fill();

        if (this.colorblindMode) {
          ctx.strokeStyle = "#082f49";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(center.x - m.tileW * 0.08, topY);
          ctx.lineTo(center.x - m.tileW * 0.02, topY + m.tileH * 0.08);
          ctx.lineTo(center.x + m.tileW * 0.1, topY - m.tileH * 0.08);
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.ellipse(center.x, topY, m.tileW * 0.26, m.tileH * 0.26, 0, 0, Math.PI * 2);
        ctx.fillStyle = this.colorblindMode
          ? `rgba(56, 189, 248, ${0.22 + pulse * 0.24})`
          : `rgba(16, 185, 129, ${0.28 + pulse * 0.28})`;
        ctx.fill();
        ctx.strokeStyle = this.colorblindMode ? "#7dd3fc" : "#34d399";
        ctx.lineWidth = 2;
        if (this.colorblindMode) ctx.setLineDash([4, 3]);
        ctx.stroke();
      }
      ctx.restore();
    } else if (cell.t === 3) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(center.x, topY - halfH * 0.55);
      ctx.lineTo(center.x + halfW * 0.55, topY);
      ctx.lineTo(center.x, topY + halfH * 0.55);
      ctx.lineTo(center.x - halfW * 0.55, topY);
      ctx.closePath();
      ctx.fillStyle = "rgba(6, 182, 212, 0.32)";
      ctx.fill();
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    } else if (cell.t === 4) {
      const bob = Math.sin(timestamp * 0.005) * 3;
      ctx.save();
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(center.x - m.tileW * 0.14, topY - m.tileH * 0.42 + bob, m.tileW * 0.28, m.tileH * 0.34, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (cell.t === 5) {
      ctx.save();
      const n = boardGrid.length;
      const typeAt = (x, y) => (x >= 0 && x < n && y >= 0 && y < n ? boardGrid[y][x].t : -1);
      const isGate = (x, y) => typeAt(x, y) === 5;
      const isSolid = (x, y) => {
        const t = typeAt(x, y);
        return t === 1 || t === 2;
      };

      const gN = isGate(gx, gy - 1);
      const gE = isGate(gx + 1, gy);
      const gS = isGate(gx, gy + 1);
      const gW = isGate(gx - 1, gy);

      const gateNS = gN || gS;
      const gateEW = gE || gW;
      const isJunction = gateNS && gateEW; // L-corner, T-junction, or + cross

      // Compute the 4 corners of this tile on its elevated top plane (topY)
      const pN = this.gridToIso(gx, gy, m);
      const pE = this.gridToIso(gx + 1, gy, m);
      const pS = this.gridToIso(gx + 1, gy + 1, m);
      const pW = this.gridToIso(gx, gy + 1, m);

      const offX = center.x - (pN.x + pS.x) * 0.5;
      const offY = topY - (pN.y + pS.y) * 0.5;
      const vN = { x: pN.x + offX, y: pN.y + offY };
      const vE = { x: pE.x + offX, y: pE.y + offY };
      const vS = { x: pS.x + offX, y: pS.y + offY };
      const vW = { x: pW.x + offX, y: pW.y + offY };

      const midN = { x: (vN.x + vE.x) * 0.5, y: (vN.y + vE.y) * 0.5 };
      const midE = { x: (vE.x + vS.x) * 0.5, y: (vE.y + vS.y) * 0.5 };
      const midS = { x: (vS.x + vW.x) * 0.5, y: (vS.y + vW.y) * 0.5 };
      const midW = { x: (vW.x + vN.x) * 0.5, y: (vW.y + vN.y) * 0.5 };
      const midC = { x: center.x, y: topY };

      // Build list of barrier segments [{ a, b }] and pylon positions
      const segments = [];
      const pylons = [];

      if (isJunction) {
        // Hub-and-spoke from center pylon out to each neighboring gate
        pylons.push(midC);
        if (gN) segments.push({ a: midC, b: midN });
        if (gE) segments.push({ a: midC, b: midE });
        if (gS) segments.push({ a: midC, b: midS });
        if (gW) segments.push({ a: midC, b: midW });
      } else {
        // Single straight barrier (either connected along one axis, or flanked by walls/pits)
        const wallNS = isSolid(gx, gy - 1) || isSolid(gx, gy + 1);
        const wallEW = isSolid(gx - 1, gy) || isSolid(gx + 1, gy);
        const alignNS = gateNS || (!gateEW && wallNS && !wallEW);

        const endA = alignNS ? midN : midW;
        const endB = alignNS ? midS : midE;
        const connA = alignNS ? gN : gW;
        const connB = alignNS ? gS : gE;

        segments.push({ a: endA, b: endB });
        if (!connA) pylons.push(endA);
        if (!connB) pylons.push(endB);
      }

      // Depth-sort segments & pylons back-to-front (smaller screen Y first) so isometric overlap stays clean
      segments.sort((s1, s2) => (s1.a.y + s1.b.y) - (s2.a.y + s2.b.y));
      pylons.sort((p1, p2) => p1.y - p2.y);

      const postW = m.tileW * 0.075;
      const postH = m.tileH * 0.78;
      const pulse = 0.5 + 0.5 * Math.sin(timestamp * 0.008);

      // 1. Render plasma curtains & horizontal filaments for each segment
      segments.forEach(({ a, b }) => {
        if (!hasKeycard) {
          ctx.fillStyle = this.colorblindMode
            ? `rgba(249, 115, 22, ${0.28 + pulse * 0.16})`
            : `rgba(239, 68, 68, ${0.22 + pulse * 0.14})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y - postH * 0.85);
          ctx.lineTo(b.x, b.y - postH * 0.85);
          ctx.lineTo(b.x, b.y - postH * 0.12);
          ctx.lineTo(a.x, a.y - postH * 0.12);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = this.colorblindMode ? "#fdba74" : "#fca5a5";
          ctx.lineWidth = 1.4;
          [0.25, 0.52, 0.78].forEach((ratio) => {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y - postH * ratio);
            ctx.lineTo(b.x, b.y - postH * ratio);
            ctx.stroke();
          });
        } else {
          ctx.strokeStyle = this.colorblindMode ? "rgba(56, 189, 248, 0.65)" : "rgba(16, 185, 129, 0.5)";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      // 2. Render emitter pylons
      pylons.forEach((pt) => {
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(pt.x - postW * 0.5, pt.y - postH, postW, postH, 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = hasKeycard
          ? (this.colorblindMode ? "#38bdf8" : "#10b981")
          : (this.colorblindMode ? "#f97316" : "#ef4444");
        ctx.beginPath();
        ctx.arc(pt.x, pt.y - postH * 0.86, postW * 0.36, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    } else if (cell.t === 6) {
      const spin = timestamp * 0.004;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(center.x, topY, m.tileW * 0.25, m.tileH * 0.25, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(168, 85, 247, 0.35)";
      ctx.fill();
      ctx.strokeStyle = "#c084fc";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(center.x + Math.cos(spin) * m.tileW * 0.14, topY + Math.sin(spin) * m.tileH * 0.14, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = "#f3e8ff";
      ctx.fill();
      ctx.restore();
    }
  }

  drawIsoWallBlock(cx, topY, m) {
    const ctx = this.ctx;
    const w = m.tileW * 0.36;
    const h = m.tileH * 0.36;
    const wallH = m.tileH * 0.68;

    ctx.beginPath();
    ctx.moveTo(cx - w, topY - wallH);
    ctx.lineTo(cx, topY + h - wallH);
    ctx.lineTo(cx, topY + h);
    ctx.lineTo(cx - w, topY);
    ctx.closePath();
    ctx.fillStyle = "#475569";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + w, topY - wallH);
    ctx.lineTo(cx, topY + h - wallH);
    ctx.lineTo(cx, topY + h);
    ctx.lineTo(cx + w, topY);
    ctx.closePath();
    ctx.fillStyle = "#334155";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, topY - h - wallH);
    ctx.lineTo(cx + w, topY - wallH);
    ctx.lineTo(cx, topY + h - wallH);
    ctx.lineTo(cx - w, topY - wallH);
    ctx.closePath();
    ctx.fillStyle = "#64748b";
    ctx.fill();
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  drawIsoRover(rover, m, timestamp) {
    const ctx = this.ctx;
    const pos = this.gridToIso(rover.visualX, rover.visualY, m);
    const lift = rover.visualZ * (m.tileH * 0.48);
    let shakeX = 0;
    if (rover.bumpTime > 0) {
      const elapsed = timestamp - rover.bumpTime;
      if (elapsed >= 0 && elapsed < 260) shakeX = Math.sin(elapsed * 0.08) * 5;
      else if (elapsed >= 260) rover.bumpTime = 0;
    }

    const s = m.tileW / 66;
    let pulseBob = 0;
    let pulseProgress = -1;
    if (rover.pulseTime > 0) {
      const elapsed = timestamp - rover.pulseTime;
      if (elapsed >= 0 && elapsed < 460) {
        pulseProgress = elapsed / 460;
        pulseBob = Math.sin(pulseProgress * Math.PI * 2) * (5.5 * s);
      } else if (elapsed >= 460) {
        rover.pulseTime = 0;
      }
    }

    const hoverBob = Math.sin(timestamp * 0.005) * 2.2;
    const rx = pos.x + shakeX;
    const ry = pos.y - lift;

    const vec = DIRECTIONS[rover.dir];
    const rVec = this.rotateDirectionVector(vec.dx, vec.dy);
    const fwdX = (rVec.dx - rVec.dy) * 0.5;
    const fwdY = (rVec.dx + rVec.dy) * 0.26;
    const sideX = (-rVec.dy - rVec.dx) * 0.5;
    const sideY = (-rVec.dy + rVec.dx) * 0.26;

    const isoPt = (f, r, u) => ({
      x: (fwdX * f + sideX * r) * m.tileW,
      y: (fwdY * f + sideY * r) * m.tileW - u * s + hoverBob + pulseBob
    });

    ctx.save();
    ctx.translate(rx, ry);

    // Ground shadow
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, 14 * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(2, 6, 23, 0.48)";
    ctx.fill();

    // Expanding sonar pulse rings & activation beam when pulsing a beacon
    if (pulseProgress >= 0) {
      [0, 0.22].forEach((delay) => {
        const t = (pulseProgress - delay) / (1 - delay);
        if (t <= 0 || t >= 1) return;
        const easeOut = 1 - Math.pow(1 - t, 2);
        const rxRing = (10 + easeOut * 34) * s;
        const ryRing = rxRing * 0.52;
        const alpha = (1 - t) * 0.9;
        ctx.beginPath();
        ctx.ellipse(0, 2 * s, rxRing, ryRing, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(110, 231, 183, ${alpha})`;
        ctx.lineWidth = (2.6 - t * 1.4) * Math.max(0.8, s);
        ctx.stroke();
      });

      if (pulseProgress < 0.7) {
        const beamAlpha = Math.sin((pulseProgress / 0.7) * Math.PI) * 0.75;
        ctx.beginPath();
        ctx.moveTo(-4 * s, -4 * s + hoverBob + pulseBob);
        ctx.lineTo(4 * s, -4 * s + hoverBob + pulseBob);
        ctx.lineTo(8 * s, 2 * s);
        ctx.lineTo(-8 * s, 2 * s);
        ctx.closePath();
        ctx.fillStyle = `rgba(110, 231, 183, ${beamAlpha})`;
        ctx.fill();
      }
    }

    // 4 corner thruster pods
    const pods = [
      [0.24, 0.24],
      [0.24, -0.24],
      [-0.24, 0.24],
      [-0.24, -0.24]
    ];
    const isPulsing = pulseProgress >= 0 && pulseProgress < 0.75;
    pods.forEach(([f, r]) => {
      const p = isoPt(f, r, 7);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 2 * s, 4.5 * s, 2.6 * s, 0, 0, Math.PI * 2);
      ctx.fillStyle = isPulsing ? "rgba(52, 211, 153, 0.75)" : "rgba(56, 189, 248, 0.45)";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 5 * s, 3 * s, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.2;
      ctx.fill();
      ctx.stroke();
    });

    // Sleek diamond hull pointing forward
    const nose = isoPt(0.42, 0, 9);
    const wingR = isoPt(-0.08, -0.28, 10);
    const tail = isoPt(-0.34, 0, 11);
    const wingL = isoPt(-0.08, 0.28, 10);

    ctx.beginPath();
    ctx.moveTo(nose.x, nose.y);
    ctx.lineTo(wingR.x, wingR.y);
    ctx.lineTo(tail.x, tail.y);
    ctx.lineTo(wingL.x, wingL.y);
    ctx.closePath();
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();

    // Glowing amber nose tip & cyan cockpit core
    const tipR = isoPt(0.22, -0.11, 9.4);
    const tipL = isoPt(0.22, 0.11, 9.4);
    ctx.beginPath();
    ctx.moveTo(nose.x, nose.y);
    ctx.lineTo(tipR.x, tipR.y);
    ctx.lineTo(tipL.x, tipL.y);
    ctx.closePath();
    ctx.fillStyle = "#facc15";
    ctx.fill();

    const core = isoPt(-0.04, 0, 11.2);
    ctx.beginPath();
    ctx.ellipse(core.x, core.y, 5.5 * s, 3.2 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = isPulsing ? "#6ee7b7" : "#38bdf8";
    ctx.fill();

    ctx.restore();
  }

  drawCompassLabels(m) {
    const ctx = this.ctx;
    const n = m.n || 6;
    const mid = (n - 1) / 2;
    const padX = Math.max(26, m.tileW * 0.42);
    const padY = Math.max(14, m.tileH * 0.45);

    const clampPos = (pt) => ({
      x: Math.max(padX, Math.min(m.width - padX, pt.x)),
      y: Math.max(padY, Math.min(m.height - padY, pt.y))
    });

    const northEdge = clampPos(this.gridToIso(mid, -1.15, m));
    const eastEdge = clampPos(this.gridToIso(n + 0.15, mid, m));
    const southEdge = clampPos(this.gridToIso(mid, n + 0.25, m));
    const westEdge = clampPos(this.gridToIso(-1.15, mid, m));

    ctx.save();
    ctx.font = "700 10px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const drawTag = (text, pos, color) => {
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.beginPath();
      ctx.roundRect(pos.x - 19, pos.y - 8, 38, 16, 4);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.fillText(text, pos.x, pos.y + 0.5);
    };

    drawTag("N (0)", northEdge, "#38bdf8");
    drawTag("E (1)", eastEdge, "#94a3b8");
    drawTag("S (2)", southEdge, "#94a3b8");
    drawTag("W (3)", westEdge, "#94a3b8");
    ctx.restore();
  }

  triggerVictoryConfetti(simState) {
    if (!simState || !simState.boardGrid || !simState.boardGrid.length) return;
    const m = this.getIsoMetrics(simState.gridSize);
    const pos = this.gridToIso(simState.rover.visualX, simState.rover.visualY, m);
    const lift = simState.rover.visualZ * (m.tileH * 0.48);
    const s = m.tileW / 66;
    const originX = pos.x;
    const originY = pos.y - lift - 10 * s;

    const palette = ["#34d399", "#38bdf8", "#facc15", "#f472b6", "#a78bfa", "#fb923c", "#f8fafc"];
    this.confettiParticles = [];
    this.confettiLastTime = 0;

    for (let i = 0; i < 85; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.55;
      const speed = 170 + Math.random() * 230;
      this.confettiParticles.push({
        x: originX + (Math.random() - 0.5) * 8,
        y: originY + (Math.random() - 0.5) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        w: 4 + Math.random() * 4.5,
        h: 3 + Math.random() * 3.5,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 14,
        flutterPhase: Math.random() * Math.PI * 2,
        age: 0,
        ttl: 2.0 + Math.random() * 0.8
      });
    }
  }

  clearConfetti() {
    this.confettiParticles = [];
    this.confettiLastTime = 0;
  }

  drawConfetti(timestamp) {
    if (!this.confettiParticles.length) return;
    if (!this.confettiLastTime) this.confettiLastTime = timestamp;
    const dt = Math.min(0.05, Math.max(0, (timestamp - this.confettiLastTime) / 1000));
    this.confettiLastTime = timestamp;

    const ctx = this.ctx;
    ctx.save();
    const remaining = [];

    for (const p of this.confettiParticles) {
      p.age += dt;
      if (p.age >= p.ttl) continue;

      p.vy += 410 * dt;
      p.vx *= 1 - 0.9 * dt;
      p.vy *= 1 - 0.45 * dt;
      p.x += p.vx * dt + Math.sin(p.age * 9 + p.flutterPhase) * 18 * dt;
      p.y += p.vy * dt;
      p.rot += p.rotSpeed * dt;

      const progress = p.age / p.ttl;
      const alpha = progress > 0.68 ? Math.max(0, 1 - (progress - 0.68) / 0.32) : 1;
      const flipScale = 0.35 + 0.65 * Math.abs(Math.cos(p.age * 10 + p.flutterPhase));

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, flipScale);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
      ctx.restore();

      remaining.push(p);
    }

    ctx.restore();
    this.confettiParticles = remaining;
  }
}