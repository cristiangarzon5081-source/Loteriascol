import Link from "next/link";
import type { GameSummaryDTO } from "@/lib/dto";
import { formatCOP } from "@/lib/format";
import { formatDateEs } from "@/lib/nextDraw";

const CATEGORY_COLORS: Record<string, string> = {
  BALOTO: "bg-gold-500 text-white",
  LOTERIA_TRADICIONAL: "bg-brand-600 text-white",
  CHANCE: "bg-emerald-600 text-white",
};

export function GameCard({ game }: { game: GameSummaryDTO }) {
  const hasResult = Boolean(game.latestResult);

  return (
    <Link
      href={`/loteria/${game.slug}`}
      className="card flex flex-col gap-3 hover:ring-brand-400 hover:shadow-md transition"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold leading-tight">{game.name}</h3>
          {game.region && (
            <p className="text-sm text-neutral-500">{game.region}</p>
          )}
        </div>
        <span
          className={`badge shrink-0 ${CATEGORY_COLORS[game.category] ?? "bg-neutral-500 text-white"}`}
        >
          {game.drawTime ?? ""}
        </span>
      </div>

      {hasResult ? (
        <div className="flex flex-col gap-1">
          <p className="text-2xs uppercase font-semibold text-neutral-400">
            Último resultado · {formatDateEs(game.latestResult!.drawDate)}
          </p>
          <p className="text-2xl font-extrabold tracking-wide text-brand-700">
            {game.latestResult!.winningNumber}
          </p>
          {game.latestResult!.series && (
            <p className="text-sm text-neutral-500">
              Serie {game.latestResult!.series}
            </p>
          )}
          {game.latestResult!.mainPrize && (
            <p className="text-sm font-semibold text-emerald-700">
              Premio mayor: {formatCOP(game.latestResult!.mainPrize)}
            </p>
          )}
        </div>
      ) : (
        <p className="text-sm text-neutral-500 italic">
          Aún no tenemos un resultado registrado para esta lotería.
        </p>
      )}

      {game.nextDrawDate && (
        <p className="text-sm text-neutral-600 border-t border-neutral-100 pt-2">
          Próximo sorteo:{" "}
          <span className="font-semibold">{formatDateEs(game.nextDrawDate)}</span>
        </p>
      )}
    </Link>
  );
}
