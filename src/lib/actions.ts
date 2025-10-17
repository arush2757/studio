'use client';

import type { GameData, BuildingType } from '@/types';
import { calculateScoresAndGrid, getDefaultGameData } from './game-logic';

const GRID_SIZE = 8;

export async function placeBuildingAction(
  currentGameData: GameData,
  {
    x,
    z,
    building,
  }: {
    x: number;
    z: number;
    building: BuildingType;
  }
): Promise<{ data?: GameData; error?: string }> {
  try {
    if (currentGameData.turn >= 15) {
      return { error: 'Game is over. No more turns allowed.' };
    }

    const index = z * GRID_SIZE + x;
    if (currentGameData.grid[index] !== null) {
      return { error: 'This plot is already occupied.' };
    }

    const updatedGameData = calculateScoresAndGrid(currentGameData, {
      x,
      z,
      type: building,
    });

    return { data: updatedGameData };
  } catch (e: any) {
    console.error(e);
    return { error: e.message || 'An unexpected error occurred.' };
  }
}

export async function resetGameAction(): Promise<{
  data?: GameData;
  error?: string;
}> {
  try {
    const newGame = getDefaultGameData();
    return { data: newGame };
  } catch (e: any) {
    console.error(e);
    return { error: e.message || 'Failed to reset the game.' };
  }
}

// This function is no longer needed for remote creation but is kept
// to support local state management in the hook.
export const createGame = () => {
  return getDefaultGameData();
};
