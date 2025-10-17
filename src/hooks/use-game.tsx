'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import {
  getOrCreateGame,
  placeBuildingAction,
  resetGameAction,
} from '@/lib/actions';
import type { GameData, BuildingType } from '@/types';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const GAME_DOC_ID = 'global_game';

interface GameContextType {
  gameData: GameData | null;
  isLoading: boolean;
  placeBuilding: (params: {
    x: number;
    z: number;
    building: BuildingType;
  }) => Promise<string | undefined>;
  resetGame: () => Promise<string | undefined>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameData, setGameData] = useState<GameData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeGame = async () => {
      // This is now redundant due to the onSnapshot listener, but we can keep it 
      // for the initial load to prevent a flicker.
      if (!gameData) {
        setIsLoading(true);
        const initialGameData = await getOrCreateGame();
        setGameData(initialGameData);
        setIsLoading(false);
      }
    };

    initializeGame();

    const gameRef = doc(db, 'games', GAME_DOC_ID);
    const unsubscribe = onSnapshot(gameRef, (doc) => {
      if (doc.exists()) {
        setGameData(doc.data() as GameData);
      } else {
        // If the doc doesn't exist (e.g., after a reset from another client),
        // we can re-initialize it.
        getOrCreateGame().then(setGameData);
      }
      if (isLoading) {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const placeBuilding = useCallback(
    async (params: { x: number; z: number; building: BuildingType }) => {
      const { error } = await placeBuildingAction(params);
      return error;
    },
    []
  );

  const resetGame = useCallback(async () => {
    const { error } = await resetGameAction();
    return error;
  }, []);

  return (
    <GameContext.Provider
      value={{ gameData, isLoading, placeBuilding, resetGame }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
