export const APPEARANCE_STORAGE_KEY = 'ampec-register-appearance-v2';
export const APPEARANCE_OPTIONS = Object.freeze({
  accent: ['teal', 'blue', 'violet', 'graphite'],
  surface: ['sculpted', 'flat'],
  motion: ['subtle', 'expressive', 'off'],
  density: ['comfortable', 'compact'],
  corners: ['rounded', 'soft', 'square'],
  textSize: ['standard', 'large'],
  background: ['soft', 'balanced', 'strong', 'none'],
  mapSize: ['standard', 'tall'],
});
export const DEFAULT_APPEARANCE = Object.freeze({
  accent: 'teal', surface: 'sculpted', motion: 'subtle', density: 'comfortable',
  corners: 'rounded', textSize: 'standard', background: 'balanced', mapSize: 'standard',
  pointerLight: true, ambientGlow: true, notifications: true,
});

/** Allowlisted values only: corrupted browser storage cannot inject CSS. */
export function normaliseAppearance(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const result = { ...DEFAULT_APPEARANCE };
  for (const [key, allowed] of Object.entries(APPEARANCE_OPTIONS)) {
    if (allowed.includes(source[key])) result[key] = source[key];
  }
  for (const key of ['pointerLight', 'ambientGlow', 'notifications']) {
    if (typeof source[key] === 'boolean') result[key] = source[key];
  }
  return result;
}

export function readAppearance(storage) {
  try {
    const saved = storage.getItem(APPEARANCE_STORAGE_KEY);
    if (saved) return normaliseAppearance(JSON.parse(saved));
    const defaults = { ...DEFAULT_APPEARANCE };
    if (storage.getItem('ampec-register-motion') === 'off') defaults.motion = 'off';
    return defaults;
  } catch { return { ...DEFAULT_APPEARANCE }; }
}

export const APPEARANCE_PRESETS = Object.freeze({
  balanced: { surface: 'sculpted', motion: 'subtle', background: 'balanced', pointerLight: true, ambientGlow: true, corners: 'rounded' },
  expressive: { surface: 'sculpted', motion: 'expressive', background: 'strong', pointerLight: true, ambientGlow: true, corners: 'rounded' },
  minimal: { surface: 'flat', motion: 'off', background: 'soft', pointerLight: false, ambientGlow: false, corners: 'soft' },
});
export function activeAppearancePreset(preferences) {
  return Object.keys(APPEARANCE_PRESETS).find((key) => Object.entries(APPEARANCE_PRESETS[key]).every(([name, value]) => preferences[name] === value)) || 'custom';
}
