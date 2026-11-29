export const MASCOT_STATES = [
  { id: "idle", label: "Idle", category: "Core AI" },
  { id: "thinking", label: "Thinking", category: "Core AI" },
  { id: "speaking", label: "Speaking", category: "Core AI" },
  { id: "listening", label: "Listening", category: "Core AI" },
  { id: "loading", label: "Loading", category: "Core AI" },
  { id: "success", label: "Success", category: "Status" },
  { id: "error", label: "Error", category: "Status" },
  { id: "alert", label: "Alert", category: "Status" },
  { id: "sleeping", label: "Sleeping", category: "Status" },
  { id: "searching", label: "Searching", category: "Core AI" },
  { id: "coding", label: "Coding", category: "Core AI" },
  { id: "happy", label: "Happy", category: "Expressive" },
  { id: "confused", label: "Confused", category: "Expressive" },
  { id: "celebrating", label: "Celebrating", category: "Expressive" },
  { id: "love", label: "Love", category: "Expressive" },
  { id: "cyber", label: "Cyber", category: "Expressive" },
];

export const EYE_STYLES = [
  { id: "classic", label: "Classic" },
  { id: "dots", label: "Minimal dots" },
  { id: "kawaii", label: "Kawaii" },
  { id: "cyber", label: "Cyber LED" },
];

export const DEFAULT_RIG = {
  version: 1,
  accent: "#6d5df6",
  eyes: {
    left: { x: 37, y: 43 },
    right: { x: 63, y: 43 },
    size: 11,
    spacing: 26,
    tilt: 0,
    style: "classic",
  },
  physics: {
    floatSpeed: 1,
    blinkRate: 1,
    tracking: 1,
  },
};

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function mergeRig(rig = {}) {
  return {
    ...DEFAULT_RIG,
    ...rig,
    eyes: {
      ...DEFAULT_RIG.eyes,
      ...(rig.eyes || {}),
      left: { ...DEFAULT_RIG.eyes.left, ...(rig.eyes?.left || {}) },
      right: { ...DEFAULT_RIG.eyes.right, ...(rig.eyes?.right || {}) },
    },
    physics: {
      ...DEFAULT_RIG.physics,
      ...(rig.physics || {}),
    },
  };
}
