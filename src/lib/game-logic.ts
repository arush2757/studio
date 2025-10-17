import type { GameData, BuildingType } from '@/types';

export const WIN_CONDITIONS = {
  energy: 15,
  happiness: 10,
  airQuality: 5,
};

const GRID_SIZE = 8;

export const getDefaultGameData = (): GameData => ({
  grid: Array(GRID_SIZE * GRID_SIZE).fill(null),
  scores: {
    energy: 0,
    happiness: 0,
    airQuality: 0,
  },
  housingCount: 0,
  turn: 0,
});

export function calculateScoresAndGrid(
  currentGameData: GameData,
  placement: { x: number; z: number; type: BuildingType }
): GameData {
  const { x, z, type } = placement;
  const index = z * GRID_SIZE + x;

  // Create a new grid with the placed building
  const newGrid = [...currentGameData.grid];
  newGrid[index] = type;

  // Initialize new scores and counts
  let newScores = {
    energy: 0,
    happiness: 0,
    airQuality: 0,
  };
  let newHousingCount = 0;

  // --- SCORE CALCULATION ---
  // This is a robust, two-pass approach. It's less performant for huge grids
  // than incremental updates, but far more reliable and bug-free for this scale.

  // 1. First pass: Apply base scores for each building
  newGrid.forEach((building) => {
    if (building === 'solar') {
      newScores.energy += 5;
    } else if (building === 'park') {
      newScores.airQuality += 1;
    } else if (building === 'housing') {
      newHousingCount += 1;
    }
  });

  // 2. Second pass: Iterate through the entire grid to apply proximity-based scores
  for (let cz = 0; cz < GRID_SIZE; cz++) {
    for (let cx = 0; cx < GRID_SIZE; cx++) {
      const cIndex = cz * GRID_SIZE + cx;
      const currentBuilding = newGrid[cIndex];

      // We only care about proximity effects on housing
      if (currentBuilding !== 'housing') continue;

      // Check adjacent cells (North, East, South, West)
      const adjacentOffsets = [
        { dx: 0, dz: -1 }, // North
        { dx: 1, dz: 0 },  // East
        { dx: 0, dz: 1 },  // South
        { dx: -1, dz: 0 }, // West
      ];

      for (const offset of adjacentOffsets) {
        const nx = cx + offset.dx;
        const nz = cz + offset.dz;

        // Check if the neighbor is within the grid boundaries
        if (nx >= 0 && nx < GRID_SIZE && nz >= 0 && nz < GRID_SIZE) {
          const nIndex = nz * GRID_SIZE + nx;
          const neighborBuilding = newGrid[nIndex];

          // Apply happiness bonus from adjacent parks
          if (neighborBuilding === 'park') {
            newScores.happiness += 2;
          }
          // Apply air quality penalty from adjacent solar panels
          else if (neighborBuilding === 'solar') {
            newScores.airQuality -= 1;
          }
        }
      }
    }
  }

  // Return the complete, updated game state
  return {
    grid: newGrid,
    scores: newScores,
    housingCount: newHousingCount,
    turn: currentGameData.turn + 1,
  };
}

    