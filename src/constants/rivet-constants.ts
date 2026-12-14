export const RIVET_CLOSED_ANGLE_DEG = 6;
export const RIVET_OPEN_ANGLE_DEG = 160;
export const RIVET_ANGLE_RANGE_DEG =
  RIVET_OPEN_ANGLE_DEG - RIVET_CLOSED_ANGLE_DEG;

export const RIVET_VIEWBOX_WIDTH = 600;
export const RIVET_VIEWBOX_HEIGHT = 540;
export const RIVET_CENTER_X_RATIO = 0.5;
export const RIVET_CENTER_Y_RATIO = 270 / RIVET_VIEWBOX_HEIGHT;

export const RIVET_UPPER_LEFT_HINGE = { x: 286, y: 94 } as const;
export const RIVET_UPPER_RIGHT_HINGE = { x: 314, y: 94 } as const;
export const RIVET_LOWER_LEFT_HINGE = { x: 286, y: 248 } as const;
export const RIVET_LOWER_RIGHT_HINGE = { x: 314, y: 248 } as const;

export const RIVET_START_AFTER_BASE_VIEWPORT_RATIO = 0.08;
export const RIVET_SCROLL_TRAVEL_VIEWPORT_RATIO = 0.78;