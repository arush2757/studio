'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { Scores } from '@/types';
import { WIN_CONDITIONS } from '@/lib/game-logic';

interface GameOverModalProps {
  isOpen: boolean;
  scores: Scores;
  onReset: () => void;
  isLoading: boolean;
}

const GameOverModal = ({ isOpen, scores, onReset, isLoading }: GameOverModalProps) => {
  const hasWon =
    scores.energy >= WIN_CONDITIONS.energy &&
    scores.happiness >= WIN_CONDITIONS.happiness &&
    scores.airQuality >= WIN_CONDITIONS.airQuality;

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{hasWon ? 'Congratulations! You Won!' : 'Game Over'}</AlertDialogTitle>
          <AlertDialogDescription>
            {hasWon
              ? 'You have successfully built a sustainable city.'
              : 'You did not meet the required scores. Better luck next time!'}
            <div className="mt-4 space-y-2 text-left">
              <h3 className="font-semibold">Final Scores:</h3>
              <p>Energy: {scores.energy} / {WIN_CONDITIONS.energy}</p>
              <p>Happiness: {scores.happiness} / {WIN_CONDITIONS.happiness}</p>
              <p>Air Quality: {scores.airQuality} / {WIN_CONDITIONS.airQuality}</p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={onReset} disabled={isLoading}>
            Play Again
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default GameOverModal;
