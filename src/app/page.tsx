import { getOrCreateGame } from '@/lib/actions';
import GameLayout from '@/components/game/game-layout';

export default async function Home() {
  const gameData = await getOrCreateGame();

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background">
      <GameLayout initialGameData={gameData} />
    </main>
  );
}
