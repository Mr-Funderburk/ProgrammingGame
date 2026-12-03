const STORAGE_STARS_KEY = "roverlogic_stars_v1";
const STORAGE_PROGRAMS_KEY = "roverlogic_programs_v1";

export function loadProgressData() {
  let levelStars = {};
  let savedPrograms = {};
  try {
    const s = localStorage.getItem(STORAGE_STARS_KEY);
    if (s) levelStars = JSON.parse(s) || {};
  } catch {
    levelStars = {};
  }
  try {
    const p = localStorage.getItem(STORAGE_PROGRAMS_KEY);
    if (p) savedPrograms = JSON.parse(p) || {};
  } catch {
    savedPrograms = {};
  }
  return { levelStars, savedPrograms };
}

export function saveLevelStars(levelStars) {
  try {
    localStorage.setItem(STORAGE_STARS_KEY, JSON.stringify(levelStars));
  } catch {}
}

export function saveLevelProgram(savedPrograms, level, main, f1, f2) {
  if (!level || level.isCustom) return;
  savedPrograms[level.id] = {
    main: structuredClone(main),
    f1: structuredClone(f1),
    f2: structuredClone(f2)
  };
  try {
    localStorage.setItem(STORAGE_PROGRAMS_KEY, JSON.stringify(savedPrograms));
  } catch {}
}

export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}

  try {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(temp);
    return ok;
  } catch {
    return false;
  }
}