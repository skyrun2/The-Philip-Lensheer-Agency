// Total time from first paint until the orbit settles. 5.5s while testing;
// later the loader should finish when the page is actually ready.
export const LOADING_SCREEN_DURATION_MS = 5500;
export const LOADING_SCREEN_DECELERATION_MS = 1200;
export const LOADING_SCREEN_FADE_OUT_MS = 700;
export const LOADING_SCREEN_TRIPLET_FLIP_INTERVAL_MS = 950;
export const LOADING_SCREEN_INVERSE_TILE_COUNT = 5;
export const LOADING_SCREEN_PROTECTED_COL_RATIO = 0.14;
export const LOADING_SCREEN_PROTECTED_ROW_RATIO = 0.2;

export const LOGO_ORBIT_CALIBRATION_PERIOD_MS = 620;
export const LOGO_ORBIT_CALIBRATION_CYCLES = 2;
export const LOGO_ORBIT_CALIBRATION_MIN_AMPLITUDE_DEG = 18;
export const LOGO_ORBIT_CALIBRATION_MAX_AMPLITUDE_DEG = 48;
export const LOGO_ORBIT_SPIN_UP_MS = 900;
export const LOGO_ORBIT_MAX_VELOCITY_DEG_PER_MS = 2.4;
export const LOGO_ORBIT_REST_STEP_DEG = 180;

// Each bracket is its own body on a spring chasing the shared orbit path.
// Different stiffness/damping makes them trail, separate and overshoot independently.
export const LOGO_ORBIT_LEFT_BRACKET_SPRING = {
  stiffness: 260,
  damping: 26,
  wobbleAmplitudeDeg: 4,
  wobblePeriodMs: 510,
  outwardSign: -1,
} as const;
export const LOGO_ORBIT_RIGHT_BRACKET_SPRING = {
  stiffness: 170,
  damping: 19,
  wobbleAmplitudeDeg: 7,
  wobblePeriodMs: 430,
  outwardSign: 1,
} as const;
export const LOGO_ORBIT_MAX_RADIAL_OFFSET = 5;
export const LOGO_ORBIT_WOBBLE_FADE_PER_FRAME = 0.93;
export const LOGO_ORBIT_SETTLE_ANGLE_EPSILON_DEG = 0.15;
export const LOGO_ORBIT_SETTLE_VELOCITY_EPSILON_DEG_PER_SEC = 4;