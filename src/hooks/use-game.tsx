'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { placeBuildingAction, resetGameAction } from '@/lib/actions';
import type { GameData, BuildingType } from '@/types';
import { getDefaultGameData } from '@/lib/game-logic';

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
    // Initialize game data locally
    const initialGameData = getDefaultGameData();
    setGameData(initialGameData);
    setIsLoading(false);
  }, []);

  const placeBuilding = useCallback(
    async (params: { x: number; z: number; building: BuildingType }) => {
      if (!gameData) return 'Game not initialized';
      setIsLoading(true);
      const { data: newGameData, error } = await placeBuildingAction(
        gameData,
        params
      );
      if (newGameData) {
        setGameData(newGameData);
      }
      setIsLoading(false);
      return error;
    },
    [gameData]
  );

  const resetGame = useCallback(async () => {
    setIsLoading(true);
    const { data: newGameData, error } = await resetGameAction();
    if (newGameData) {
      setGameData(newGameData);
    }
    setIsLoading(false);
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
