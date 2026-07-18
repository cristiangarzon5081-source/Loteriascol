import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toGameSummaryDTO } from "@/lib/dto";

export const dynamic = "force-dynamic";

/**
 * GET /api/games
 * GET /api/games?category=BALOTO|LOTERIA_TRADICIONAL|CHANCE
 *
 * Devuelve el catálogo de juegos activos, ordenados por categoría y
 * sortOrder, cada uno con su resultado más reciente y la fecha del próximo
 * sorteo. Usado para las "listas ordenadas" de la app.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  const validCategories = ["BALOTO", "LOTERIA_TRADICIONAL", "CHANCE"] as const;
  if (category && !validCategories.includes(category as typeof validCategories[number])) {
    return NextResponse.json(
      { error: `category inválida. Usa una de: ${validCategories.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const games = await prisma.game.findMany({
      where: {
        isActive: true,
        ...(category ? { category: category as (typeof validCategories)[number] } : {}),
      },
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
      include: {
        results: {
          orderBy: { drawDate: "desc" },
          take: 1,
        },
      },
    });

    const data = games.map(toGameSummaryDTO);
    return NextResponse.json({ games: data });
  } catch (err) {
    console.error("Error listando juegos:", err);
    return NextResponse.json(
      { error: "No se pudo obtener el listado de loterías en este momento." },
      { status: 500 }
    );
  }
}
