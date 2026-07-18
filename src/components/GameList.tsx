import type { GameSummaryDTO } from "@/lib/dto";
import { GameCard } from "./GameCard";

export function GameList({
  title,
  description,
  games,
}: {
  title: string;
  description?: string;
  games: GameSummaryDTO[];
}) {
  if (games.length === 0) return null;

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-2xl font-extrabold text-neutral-900">{title}</h2>
        {description && <p className="text-neutral-500">{description}</p>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {games.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>
    </section>
  );
}
