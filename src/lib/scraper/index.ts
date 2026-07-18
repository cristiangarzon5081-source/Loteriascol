import { prisma } from "@/lib/prisma";
import { fetchHtml } from "./http";
import { parseLoteriasDeHoy, matchResultToGame } from "./parsers/loteriasdehoy";
import { parseResultadoDeLaLoteria } from "./parsers/resultadodelaloteria";
import type { ScrapedResult, SourceFetchOutcome, SourceKey } from "./types";
import { foldText } from "./normalize";

/** Cachea el HTML descargado por URL durante una sola corrida, ya que varios
 * juegos comparten la misma página de categoría (ej. todos los chances). */
type FetchCache = Map<string, Promise<SourceFetchOutcome>>;

function parserFor(sourceKey: SourceKey) {
  return sourceKey === "loteriasdehoy" ? parseLoteriasDeHoy : parseResultadoDeLaLoteria;
}

async function getOrFetchSource(
  cache: FetchCache,
  sourceKey: SourceKey,
  sourceUrl: string
): Promise<SourceFetchOutcome> {
  const cacheKey = `${sourceKey}::${sourceUrl}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const promise = (async (): Promise<SourceFetchOutcome> => {
    try {
      const html = await fetchHtml(sourceUrl);
      const results = parserFor(sourceKey)(html);
      return { sourceKey, sourceUrl, ok: true, results };
    } catch (err) {
      return {
        sourceKey,
        sourceUrl,
        ok: false,
        error: err instanceof Error ? err.message : String(err),
        results: [],
      };
    }
  })();

  cache.set(cacheKey, promise);
  return promise;
}

export interface ScrapeRunSummary {
  gamesTotal: number;
  resultsSaved: number;
  errorsCount: number;
  errorsDetail: Array<{ gameSlug: string; sourceKey: string; message: string }>;
}

/**
 * Ejecuta el scraping para todos los juegos activos: para cada uno intenta
 * su fuente de mayor prioridad y, si falla o no encuentra el resultado, cae
 * a la siguiente fuente configurada. Guarda el resultado más reciente
 * encontrado y actualiza el estado de cada GameSource para monitoreo.
 */
export async function runScrapeForAllGames(
  triggeredBy: string = "manual"
): Promise<ScrapeRunSummary> {
  const games = await prisma.game.findMany({
    where: { isActive: true },
    include: { sourceConfigs: { orderBy: { priority: "asc" } } },
  });

  const cache: FetchCache = new Map();
  const errorsDetail: ScrapeRunSummary["errorsDetail"] = [];
  let resultsSaved = 0;

  for (const game of games) {
    let matched: ScrapedResult | null = null;
    let matchedSourceKey: SourceKey | null = null;
    let matchedSourceUrl: string | null = null;

    for (const source of game.sourceConfigs) {
      const outcome = await getOrFetchSource(
        cache,
        source.sourceKey as SourceKey,
        source.sourceUrl
      );

      await prisma.gameSource.update({
        where: { id: source.id },
        data: {
          lastCheckedAt: new Date(),
          status: outcome.ok ? "OK" : "FAILING",
          lastError: outcome.ok ? null : outcome.error ?? "Error desconocido",
          ...(outcome.ok ? { lastSuccessAt: new Date() } : {}),
        },
      });

      if (!outcome.ok) {
        errorsDetail.push({
          gameSlug: game.slug,
          sourceKey: source.sourceKey,
          message: outcome.error ?? "Error desconocido",
        });
        continue;
      }

      const found = matchResultToGame(outcome.results, [game.name, ...game.aliases]);
      if (found && found.winningNumber) {
        matched = found;
        matchedSourceKey = source.sourceKey as SourceKey;
        matchedSourceUrl = source.sourceUrl;
        break; // fuente de mayor prioridad ya dio resultado, no seguir con las demás
      }
    }

    if (!matched || !matchedSourceKey) {
      errorsDetail.push({
        gameSlug: game.slug,
        sourceKey: "n/a",
        message: "Ninguna fuente devolvió un resultado reconocible para este juego",
      });
      continue;
    }

    const drawDateISO = matched.drawDateISO ?? new Date().toISOString().slice(0, 10);

    try {
      await prisma.drawResult.upsert({
        where: {
          gameId_drawDate: {
            gameId: game.id,
            drawDate: new Date(`${drawDateISO}T00:00:00.000Z`),
          },
        },
        create: {
          gameId: game.id,
          drawDate: new Date(`${drawDateISO}T00:00:00.000Z`),
          winningNumber: matched.winningNumber!,
          series: matched.series,
          mainPrize: matched.prizeAmount,
          mainPrizeText: matched.prizeText,
          sourceKey: matchedSourceKey,
          sourceUrl: matchedSourceUrl,
        },
        update: {
          winningNumber: matched.winningNumber!,
          series: matched.series,
          mainPrize: matched.prizeAmount,
          mainPrizeText: matched.prizeText,
          sourceKey: matchedSourceKey,
          sourceUrl: matchedSourceUrl,
        },
      });

      if (matched.nextDrawDateISO || matched.nextDrawPrizeText) {
        await prisma.game.update({
          where: { id: game.id },
          data: {
            nextDrawDate: matched.nextDrawDateISO
              ? new Date(`${matched.nextDrawDateISO}T00:00:00.000Z`)
              : undefined,
            nextDrawPrizeText: matched.nextDrawPrizeText ?? undefined,
          },
        });
      }

      resultsSaved += 1;
    } catch (err) {
      errorsDetail.push({
        gameSlug: game.slug,
        sourceKey: matchedSourceKey,
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const summary: ScrapeRunSummary = {
    gamesTotal: games.length,
    resultsSaved,
    errorsCount: errorsDetail.length,
    errorsDetail,
  };

  await prisma.scrapeLog.create({
    data: {
      finishedAt: new Date(),
      gamesTotal: summary.gamesTotal,
      resultsSaved: summary.resultsSaved,
      errorsCount: summary.errorsCount,
      errorsDetail: summary.errorsDetail,
      triggeredBy,
    },
  });

  return summary;
}

/** Re-exporta helpers usados por otras capas (API de búsqueda, etc.) */
export { foldText };
