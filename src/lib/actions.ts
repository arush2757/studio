'use server';

import { revalidatePath } from 'next/cache';
import { doc, getDoc, setDoc, runTransaction } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { GameData, BuildingType } from '@/types';
import { calculateScoresAndGrid } from './game-logic';

const GAME_DOC_ID = 'global_game';

const getDefaultGameData = (): GameData => ({
  grid: Array(8)
    .fill(null)
    .map(() => Array(8).fill(null)),
  scores: {
    energy: 0,
    happiness: 0,
    airQuality: 0,
  },
  housingCount: 0,
  turn: 0,
});

export async function getOrCreateGame(): Promise<GameData> {
  const gameRef = doc(db, 'games', GAME_DOC_ID);
  const gameSnap = await getDoc(gameRef);

  if (gameSnap.exists()) {
    return gameSnap.data() as GameData;
  } else {
    const defaultGame = getDefaultGameData();
    await setDoc(gameRef, defaultGame);
    return defaultGame;
  }
}

export async function placeBuildingAction({
  x,
  z,
  building,
}: {
  x: number;
  z: number;
  building: BuildingType;
}): Promise<{ data?: GameData; error?: string }> {
  const gameRef = doc(db, 'games', GAME_DOC_ID);

  try {
    await runTransaction(db, async (transaction) => {
      const gameSnap = await transaction.get(gameRef);
      if (!gameSnap.exists()) {
        throw new Error('Game not found.');
      }

      const currentGameData = gameSnap.data() as GameData;

      if (currentGameData.turn >= 15) {
        throw new Error('Game is over. No more turns allowed.');
      }
      if (currentGameData.grid[x][z] !== null) {
        throw new Error('This plot is already occupied.');
      }

      const updatedGameData = calculateScoresAndGrid(currentGameData, {
        x,
        z,
        type: building,
      });

      transaction.set(gameRef, updatedGameData);
    });

    revalidatePath('/');
    return {};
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
    const gameRef = doc(db, 'games', GAME_DOC_ID);
    const newGame = getDefaultGameData();
    await setDoc(gameRef, newGame);

    revalidatePath('/');
    return { data: newGame };
  } catch (e: any) {
    console.error(e);
    return { error: e.message || 'Failed to reset the game.' };
  }
}
