import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toDrawResultDTO } from "@/lib/dto";
import { computeNextDrawDate } from "@/lib/nextDraw";

export const dynamic = "force-dynamic";

/**
 * GET /api/games/[slug]?historyLimit=15
 *
 * Devuelve el detalle completo de un juego: metadatos, resultado más
 * reciente, fecha del próximo sorteo, e histórico de sorteos anteriores.
 */
export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const { searchParams } = new URL(request.url);
  const historyLimit = Math.min(
    Math.max(parseInt(searchParams.get("historyLimit") ?? "15", 10) || 15, 1),
    100
  );

  try {
    const game = await prisma.game.findUnique({
      where: { slug: params.slug },
      include: {
        results: {
          orderBy: { drawDate: "desc" },
          take: historyLimit,
        },
      },
    });

    if (!game || !game.isActive) {
      return NextResponse.json(
        { error: "Lotería, chance o Baloto no encontrado." },
        { status: 404 }
      );
    }

    const [latest, ...previous] = game.results;
    const nextDrawISO =
      game.nextDrawDate?.toISOString().slice(0, 10) ??
      computeNextDrawDate(game.drawDays);

    return NextResponse.json({
      game: {
        id: game.id,
        slug: game.slug,
        name: game.name,
        shortName: game.shortName,
        category: game.category,
        region: game.region,
        drawDays: game.drawDays,
        drawTime: game.drawTime,
        nextDrawDate: nextDrawISO,
        nextDrawPrizeText: game.nextDrawPrizeText,
      },
      latestResult: latest ? toDrawResultDTO(latest) : null,
      previousResults: previous.map(toDrawResultDTO),
    });
  } catch (err) {
    console.error(`Error obteniendo el juego ${params.slug}:`, err);
    return NextResponse.json(
      { error: "No se pudo obtener el resultado en este momento." },
      { status: 500 }
    );
  }
}
