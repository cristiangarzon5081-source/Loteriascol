import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toGameSummaryDTO } from "@/lib/dto";
import { foldText } from "@/lib/scraper/normalize";

export const dynamic = "force-dynamic";

/**
 * GET /api/search?q=texto
 *
 * Búsqueda de loterías/chances/Baloto por nombre, alias o región. Diseñada
 * para ser tolerante a texto proveniente del reconocimiento de voz
 * (sin tildes, con variaciones menores), usando comparación "folded"
 * (minúsculas y sin acentos) y coincidencia parcial en ambas direcciones.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();

  if (!q) {
    return NextResponse.json({ query: q, results: [] });
  }

  const foldedQuery = foldText(q);
  const queryTokens = foldedQuery.split(" ").filter((t) => t.length > 1);

  try {
    const games = await prisma.game.findMany({
      where: { isActive: true },
      include: {
        results: { orderBy: { drawDate: "desc" }, take: 1 },
      },
    });

    const scored = games
      .map((game) => {
        const haystacks = [game.name, ...(game.shortName ? [game.shortName] : []), ...game.aliases, game.region ?? ""].map(
          foldText
        );

        let score = 0;
        for (const h of haystacks) {
          if (h === foldedQuery) score += 100;
          else if (h.startsWith(foldedQuery)) score += 60;
          else if (h.includes(foldedQuery)) score += 40;

          for (const token of queryTokens) {
            if (h.includes(token)) score += 5;
          }
        }

        return { game, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    const results = scored.map((entry) => toGameSummaryDTO(entry.game));

    return NextResponse.json({ query: q, results });
  } catch (err) {
    console.error("Error en la búsqueda:", err);
    return NextResponse.json(
      { error: "No se pudo completar la búsqueda en este momento." },
      { status: 500 }
    );
  }
}
