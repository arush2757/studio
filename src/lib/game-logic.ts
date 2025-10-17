import type { GameData, BuildingType } from '@/types';

export const WIN_CONDITIONS = {
  energy: 15,
  happiness: 10,
  airQuality: 5,
};

const GRID_SIZE = 8;

export function calculateScoresAndGrid(
    currentGameData: GameData,
    placement: { x: number, z: number, type: BuildingType }
): GameData {
    const { x, z, type } = placement;
    const index = z * GRID_SIZE + x;

    // Create a new grid with the new building
    const newGrid = [...currentGameData.grid];
    newGrid[index] = type;

    // Reset scores and counts to be recalculated from scratch
    const newScores = {
        energy: 0,
        happiness: 0,
        airQuality: 0,
    };
    let newHousingCount = 0;

    // 1. First pass: Apply base scores for each building
    for (const building of newGrid) {
        if (building === 'solar') {
            newScores.energy += 5;
        } else if (building === 'park') {
            newScores.airQuality += 1;
        } else if (building === 'housing') {
            newHousingCount += 1;
        }
    }

    // 2. Second pass: Apply proximity-based scores
    for (let currentZ = 0; currentZ < GRID_SIZE; currentZ++) {
        for (let currentX = 0; currentX < GRID_SIZE; currentX++) {
            const currentIndex = currentZ * GRID_SIZE + currentX;
            const currentBuilding = newGrid[currentIndex];

            if (!currentBuilding) continue;

            // Check adjacent cells for proximity effects
            for (let dz = -1; dz <= 1; dz++) {
                for (let dx = -1; dx <= 1; dx++) {
                    if (dx === 0 && dz === 0) continue; // Skip the building itself

                    const neighborX = currentX + dx;
                    const neighborZ = currentZ + dz;

                    if (neighborX >= 0 && neighborX < GRID_SIZE && neighborZ >= 0 && neighborZ < GRID_SIZE) {
                        const neighborIndex = neighborZ * GRID_SIZE + neighborX;
                        const neighborBuilding = newGrid[neighborIndex];

                        if (neighborBuilding) {
                            // Housing gets +2 happiness next to a park
                            if (currentBuilding === 'housing' && neighborBuilding === 'park') {
                                newScores.happiness += 2;
                            }
                            // Housing gets -1 air quality next to a solar panel
                            if (currentBuilding === 'housing' && neighborBuilding === 'solar') {
                                newScores.airQuality -= 1;
                            }
                        }
                    }
                }
            }
        }
    }

    return {
        grid: newGrid,
        scores: newScores,
        housingCount: newHousingCount,
        turn: currentGameData.turn + 1,
    };
}

    