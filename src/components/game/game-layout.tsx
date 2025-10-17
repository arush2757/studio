'use client';

import { useState, useTransition } from 'react';
import { Loader } from 'lucide-react';
import type { BuildingType } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { useGame } from '@/hooks/use-game';

import GameCanvas from './game-canvas';
import Controls from './controls';
import Scoreboard from './scoreboard';
import GameOverModal from './game-over-modal';
import HowToPlay from './how-to-play';
import { Button } from '@/components/ui/button';

export default function GameLayout() {
  const { gameData, placeBuilding, resetGame, isLoading: isGameLoading } = useGame();
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingType | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handlePlaceBuilding = (x: number, z: number) => {
    if (!selectedBuilding) {
      toast({
        title: 'No building selected',
        description: 'Please select a building to place.',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
      const error = await placeBuilding({ x, z, building: selectedBuilding });
      if (error) {
        toast({
          title: 'Placement Error',
          description: error,
          variant: 'destructive',
        });
      }
      // Deselect building after placement for better UX
      // setSelectedBuilding(null);
    });
  };

  const handleResetGame = () => {
    startTransition(async () => {
      const error = await resetGame();
      if (error) {
        toast({
          title: 'Error',
          description: error,
          variant: 'destructive',
        });
      } else {
        setSelectedBuilding(null);
      }
    });
  };

  if (!gameData) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">
        <Loader className="animate-spin h-12 w-12 text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Game...</p>
      </div>
    );
  }

  const isLoading = isGameLoading || isPending;
  const isGameOver = gameData.turn >= 15;

  return (
    <div className="relative flex flex-col lg:flex-row gap-8 p-4 md:p-8 w-full max-w-7xl mx-auto">
      {isLoading && (
        <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center z-50 rounded-lg">
          <Loader className="animate-spin h-12 w-12 text-primary" />
        </div>
      )}

      <div className="flex-grow lg:w-2/3">
        <GameCanvas
          gameData={gameData}
          selectedBuilding={selectedBuilding}
          onPlaceBuilding={handlePlaceBuilding}
          isLoading={isLoading}
        />
      </div>

      <div className="w-full lg:w-1/3 flex flex-col gap-8">
        <h1 className="text-4xl font-bold text-primary text-center lg:text-left">
          EcoBlock Builder
        </h1>
        <Scoreboard scores={gameData.scores} turn={gameData.turn} />
        <Controls
          selectedBuilding={selectedBuilding}
          onSelectBuilding={setSelectedBuilding}
          isGameOver={isGameOver}
          isLoading={isLoading}
        />
        <HowToPlay />
        {isGameOver && (
          <Button onClick={handleResetGame} disabled={isLoading}>
            Play Again
          </Button>
        )}
      </div>

      <GameOverModal
        isOpen={isGameOver}
        scores={gameData.scores}
        onReset={handleResetGame}
        isLoading={isLoading}
      />
    </div>
  );
}
