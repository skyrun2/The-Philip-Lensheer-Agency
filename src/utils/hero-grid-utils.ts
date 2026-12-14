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

interface WeightedTileCandidate {
  key: string;
  weight: number;
}

function sampleWeightedCandidates(
  pool: WeightedTileCandidate[],
  count: number,
): string[] {
  const remaining = [...pool];
  const selected: string[] = [];

  while (selected.length < count && remaining.length > 0) {
    let totalWeight = 0;
    for (let idx = 0; idx < remaining.length; idx += 1) {
      totalWeight += remaining[idx].weight;
    }

    let threshold = Math.random() * totalWeight;
    let chosenIndex = remaining.length - 1;

    for (let idx = 0; idx < remaining.length; idx += 1) {
      threshold -= remaining[idx].weight;
      if (threshold <= 0) {
        chosenIndex = idx;
        break;
      }
    }

    selected.push(remaining[chosenIndex].key);
    remaining.splice(chosenIndex, 1);
  }

  return selected;
}

export function pickRandomAvailableTileKeys(
  rows: number,
  cols: number,
  bounds: TextZoneBounds,
  excludedKeys: Set<string>,
  count: number,
): string[] {
  const topBottomCandidates: WeightedTileCandidate[] = [];
  const sideEdgeFallbackCandidates: WeightedTileCandidate[] = [];
  const hasVerticalZoneBounds = bounds.startRow >= 0 && bounds.endRow >= 0;

  for (let row = 0; row < rows; row += 1) {
    const isSideEdgeRow =
      hasVerticalZoneBounds && row >= bounds.startRow && row <= bounds.endRow;
    const verticalEdgeDistance = Math.min(row, rows - 1 - row);
    const verticalGravityWeight = 1 / (1 + verticalEdgeDistance * 1.5);

    for (let col = 0; col < cols; col += 1) {
      if (isTileInTextZone(row, col, bounds)) {
        continue;
      }
      const key = getTileKey(row, col);
      if (excludedKeys.has(key)) {
        continue;
      }

      if (isSideEdgeRow) {
        sideEdgeFallbackCandidates.push({ key, weight: 1 });
      } else {
        topBottomCandidates.push({ key, weight: verticalGravityWeight });
      }
    }
  }

  const primarySelection = sampleWeightedCandidates(topBottomCandidates, count);
  if (primarySelection.length >= count) {
    return primarySelection;
  }

  const fallbackSelection = sampleWeightedCandidates(
    sideEdgeFallbackCandidates,
    count - primarySelection.length,
  );
  return [...primarySelection, ...fallbackSelection];
}