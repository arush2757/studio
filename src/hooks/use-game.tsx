'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import { calculateScoresAndGrid, getDefaultGameData } from '@/lib/game-logic';
import type { GameData, BuildingType } from '@/types';

interface GameContextType {
  gameData: GameData | null;
  isLoading: boolean;
  placeBuilding: (params: {
    x: number;
    z: number;
    building: BuildingType;
  }) => string | undefined;
  resetGame: () => string | undefined;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameData, setGameData] = useState<GameData | null>(getDefaultGameData());
  const [isLoading, setIsLoading] = useState(false);

  const placeBuilding = useCallback(
    (params: { x: number; z: number; building: BuildingType }) => {
      let error;
      setGameData(prevGameData => {
        if (!prevGameData) {
            error = 'Game not initialized';
            return null;
        }
        if (prevGameData.turn >= 15) {
            error = 'Game is over. No more turns allowed.';
            return prevGameData;
        }
        
        const GRID_SIZE = 8;
        const index = params.z * GRID_SIZE + params.x;
        if (prevGameData.grid[index] !== null) {
            error = 'This plot is already occupied.';
            return prevGameData;
        }

        const newGameData = calculateScoresAndGrid(prevGameData, {
            x: params.x,
            z: params.z,
            type: params.building,
        });
        
        return newGameData;
      });
      return error;
    },
    []
  );

  const resetGame = useCallback(() => {
    let error;
    try {
        setGameData(getDefaultGameData());
    } catch (e: any) {
        error = e.message || 'Failed to reset the game.';
    }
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
