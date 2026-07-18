import type { Game, DrawResult, GameCategory } from "@prisma/client";
import { computeNextDrawDate } from "./nextDraw";

export interface GameSummaryDTO {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  category: GameCategory;
  region: string | null;
  drawDays: number[];
  drawTime: string | null;
  latestResult: DrawResultDTO | null;
  nextDrawDate: string | null;
}

export interface DrawResultDTO {
  id: string;
  drawDate: string; // ISO YYYY-MM-DD
  winningNumber: string;
  series: string | null;
  mainPrize: string | null; // BigInt serializado como string
  mainPrizeText: string | null;
  sourceKey: string;
  sourceUrl: string | null;
  verified: boolean;
}

export function toDrawResultDTO(result: DrawResult): DrawResultDTO {
  return {
    id: result.id,
    drawDate: result.drawDate.toISOString().slice(0, 10),
    winningNumber: result.winningNumber,
    series: result.series,
    mainPrize: result.mainPrize !== null ? result.mainPrize.toString() : null,
    mainPrizeText: result.mainPrizeText,
    sourceKey: result.sourceKey,
    sourceUrl: result.sourceUrl,
    verified: result.verified,
  };
}

export function toGameSummaryDTO(
  game: Game & { results: DrawResult[] }
): GameSummaryDTO {
  const latest = game.results[0] ?? null;
  const nextDrawISO =
    game.nextDrawDate?.toISOString().slice(0, 10) ??
    computeNextDrawDate(game.drawDays);

  return {
    id: game.id,
    slug: game.slug,
    name: game.name,
    shortName: game.shortName,
    category: game.category,
    region: game.region,
    drawDays: game.drawDays,
    drawTime: game.drawTime,
    latestResult: latest ? toDrawResultDTO(latest) : null,
    nextDrawDate: nextDrawISO,
  };
}
