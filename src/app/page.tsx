import GameLayout from '@/components/game/game-layout';
import { GameProvider } from '@/hooks/use-game';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background">
      <GameProvider>
        <GameLayout />
      </GameProvider>
    </main>
  );
}
