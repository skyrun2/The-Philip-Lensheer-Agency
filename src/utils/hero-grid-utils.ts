export interface GridDimensions {
  rows: number;
  cols: number;
}

export interface TextZoneBounds {
  startRow: number;
  endRow: number;
  startCol: number;
  endCol: number;
}

export function calculateGridDimensions(
  viewportWidth: number,
  viewportHeight: number,
  tileSizePx: number,
): GridDimensions {
  const cols = Math.max(6, Math.ceil(viewportWidth / tileSizePx));
  const rows = Math.max(6, Math.ceil(viewportHeight / tileSizePx));
  return { rows, cols };
}

export interface TextZoneScaleOptions {
  colRatio?: number;
  rowRatio?: number;
}

export function calculateTextZoneBounds(
  rows: number,
  cols: number,
  options?: TextZoneScaleOptions,
): TextZoneBounds {
  const colRatio = options?.colRatio ?? 0.64;
  const rowRatio = options?.rowRatio ?? 0.48;

  const zoneColSpan = Math.min(
    Math.max(1, cols - 2),
    Math.max(4, Math.ceil(cols * colRatio)),
  );
  const zoneRowSpan = Math.min(
    Math.max(1, rows - 2),
    Math.max(3, Math.ceil(rows * rowRatio)),
  );

  const startCol = Math.floor((cols - zoneColSpan) / 2);
  const endCol = startCol + zoneColSpan - 1;
  const startRow = Math.floor((rows - zoneRowSpan) / 2);
  const endRow = startRow + zoneRowSpan - 1;

  return { startRow, endRow, startCol, endCol };
}

export function isTileInTextZone(
  row: number,
  col: number,
  bounds: TextZoneBounds,
): boolean {
  return (
    row >= bounds.startRow &&
    row <= bounds.endRow &&
    col >= bounds.startCol &&
    col <= bounds.endCol
  );
}

export function getTileKey(row: number, col: number): string {
  return `${row}-${col}`;
}

export function calculateOrganicWaveDelayMs(
  row: number,
  col: number,
  stepDelayMs: number,
  wriggleAmplitudeMs: number,
): number {
  const diagonalProgress = row + col;
  const perpendicularOffset = row - col;

  const primaryUndulation =
    Math.sin(diagonalProgress * 0.55 + perpendicularOffset * 0.42) *
    wriggleAmplitudeMs;
  const secondaryRipple =
    Math.cos(row * 0.85 - col * 0.65) * (wriggleAmplitudeMs * 0.45);

  const rawDelay =
    diagonalProgress * stepDelayMs + primaryUndulation + secondaryRipple;

  return Math.max(0, Math.round(rawDelay));
}

export function pickRandomAvailableTileKeys(
  rows: number,
  cols: number,
  bounds: TextZoneBounds,
  excludedKeys: Set<string>,
  count: number,
): string[] {
  const candidates: string[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if (isTileInTextZone(row, col, bounds)) {
        continue;
      }
      const key = getTileKey(row, col);
      if (!excludedKeys.has(key)) {
        candidates.push(key);
      }
    }
  }

  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    const current = candidates[index];
    candidates[index] = candidates[swapIndex];
    candidates[swapIndex] = current;
  }

  return candidates.slice(0, count);
}