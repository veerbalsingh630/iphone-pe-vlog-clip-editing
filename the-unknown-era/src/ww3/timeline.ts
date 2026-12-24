// "Could AI Start World War 3?" — 10-second 3D test.
// All times are in frames at 30 fps (global, from the start of the composition).
export const WW3_FPS = 30;
export const WW3_WIDTH = 1920;
export const WW3_HEIGHT = 1080;
export const WW3_FRAMES = 300; // exactly 10.000 s

// 0–3 s  The world on edge   | 3–6 s AI takes control | 6–10 s The warning
export const SHOT = {
  earth: {from: 0, to: 92}, // orbit push-in; red signals spread across the continents
  room: {from: 90, to: 180}, // command center dolly-in behind the analysts
  reveal: {from: 180, to: 222}, // the holographic AI face looks down at the Earth
  shock: {from: 222, to: 258}, // analysts turn toward the screen
  eyes: {from: 258, to: 300}, // quick push into the AI's eyes, impact
} as const;

// The command-center canvas mounts slightly before its first shot so its
// textures and shaders are ready when the cut from the Earth arrives.
export const ROOM_MOUNT = 84;

// Story beats used by both picture and sound.
export const BEAT = {
  aiWake: 128, // the AI interface starts to activate on the main screen
  redAlert: 182, // room flips to red alert
  faceFormed: 205, // hologram face fully resolved
  turn: 226, // analysts react
  eyesFlare: 284, // eyes flare white-hot
  impact: 288, // the final hit (9.6 s)
} as const;

// Narration placement (seconds). Filled in from tts output, see public/ww3/audio/narration.json
export const VO = {
  line1At: 0.45,
  line2At: 6.2,
} as const;
