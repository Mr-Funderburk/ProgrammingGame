let audioCtx = null;
let soundEnabled = true;

export function isSoundEnabled() {
  return soundEnabled;
}

export function setSoundEnabled(enabled) {
  soundEnabled = Boolean(enabled);
  return soundEnabled;
}

export function toggleSound() {
  soundEnabled = !soundEnabled;
  return soundEnabled;
}

function playTone(freq, type = "sine", duration = 0.11, gainVal = 0.08, delay = 0) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore blocked audio context on restricted browsers
  }
}

export function playSfx(kind) {
  if (!soundEnabled) return;
  if (kind === "MOVE") playTone(260, "triangle", 0.09, 0.07);
  else if (kind === "JUMP") {
    playTone(320, "sine", 0.08, 0.08, 0);
    playTone(520, "sine", 0.12, 0.08, 0.06);
  } else if (kind === "TURN") playTone(410, "sine", 0.06, 0.05);
  else if (kind === "PULSE") {
    playTone(587.33, "sine", 0.14, 0.09, 0);
    playTone(880, "sine", 0.18, 0.09, 0.08);
  } else if (kind === "PULSE_OFF") {
    playTone(880, "sine", 0.12, 0.08, 0);
    playTone(587.33, "sine", 0.16, 0.08, 0.07);
  } else if (kind === "KEYCARD") {
    playTone(660, "triangle", 0.1, 0.09, 0);
    playTone(990, "triangle", 0.16, 0.09, 0.07);
  } else if (kind === "WARP") {
    playTone(720, "sawtooth", 0.12, 0.06, 0);
    playTone(360, "sine", 0.16, 0.08, 0.07);
  } else if (kind === "ERROR") {
    playTone(150, "sawtooth", 0.18, 0.09, 0);
  } else if (kind === "WIN") {
    playTone(523.25, "triangle", 0.14, 0.09, 0);
    playTone(659.25, "triangle", 0.14, 0.09, 0.1);
    playTone(783.99, "triangle", 0.16, 0.09, 0.2);
    playTone(1046.5, "triangle", 0.28, 0.1, 0.3);
  }
}