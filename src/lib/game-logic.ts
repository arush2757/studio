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

    // Deep copy to avoid mutation issues
    const newGrid = [...currentGameData.grid];
    const newScores = { ...currentGameData.scores };
    let newHousingCount = currentGameData.housingCount;

    // Place the new building
    newGrid[index] = type;

    // 1. Apply immediate effects of the placed building
    switch (type) {
        case 'solar':
            newScores.energy += 5;
            break;
        case 'park':
            newScores.airQuality += 1;
            break;
        case 'housing':
            newHousingCount += 1;
            break;
    }

    // 2. Apply proximity effects by checking adjacent cells
    for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
            if (dx === 0 && dz === 0) continue;

            const nx = x + dx;
            const nz = z + dz;

            if (nx >= 0 && nx < GRID_SIZE && nz >= 0 && nz < GRID_SIZE) {
                const adjacentIndex = nz * GRID_SIZE + nx;
                const adjacentBuilding = newGrid[adjacentIndex];
                if (adjacentBuilding) {
                    // Logic when placing a PARK
                    if (type === 'park' && adjacentBuilding === 'housing') {
                        newScores.happiness += 2;
                    }
                    // Logic when placing HOUSING
                    if (type === 'housing') {
                        if (adjacentBuilding === 'park') {
                            newScores.happiness += 2;
                        }
                        if (adjacentBuilding === 'solar') {
                            newScores.airQuality -= 1;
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
