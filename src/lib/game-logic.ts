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
    let newScores = {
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
    for (let cz = 0; cz < GRID_SIZE; cz++) {
        for (let cx = 0; cx < GRID_SIZE; cx++) {
            const cIndex = cz * GRID_SIZE + cx;
            const currentBuilding = newGrid[cIndex];

            if (!currentBuilding) continue;

            // Check adjacent cells for proximity effects
            for (let dz = -1; dz <= 1; dz++) {
                for (let dx = -1; dx <= 1; dx++) {
                    if (dx === 0 && dz === 0) continue; // Skip the building itself
                    
                    // only check cardinal directions
                    if (Math.abs(dx) + Math.abs(dz) > 1) continue;

                    const nx = cx + dx;
                    const nz = cz + dz;

                    if (nx >= 0 && nx < GRID_SIZE && nz >= 0 && nz < GRID_SIZE) {
                        const nIndex = nz * GRID_SIZE + nx;
                        const neighborBuilding = newGrid[nIndex];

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

    