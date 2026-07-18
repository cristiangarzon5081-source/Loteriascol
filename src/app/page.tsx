import { prisma } from "@/lib/prisma";
import { toGameSummaryDTO } from "@/lib/dto";
import { SearchBar } from "@/components/SearchBar";
import { GameList } from "@/components/GameList";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CATEGORY_DESCRIPTION, CATEGORY_LABEL } from "@/lib/game-labels";
import type { GameCategory } from "@prisma/client";

export const revalidate = 60; // refresca la página cada 60s como máximo

async function getGamesByCategory() {
  const games = await prisma.game.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
    include: { results: { orderBy: { drawDate: "desc" }, take: 1 } },
  });

  const grouped: Record<GameCategory, ReturnType<typeof toGameSummaryDTO>[]> = {
    BALOTO: [],
    LOTERIA_TRADICIONAL: [],
    CHANCE: [],
  };

  for (const game of games) {
    grouped[game.category].push(toGameSummaryDTO(game));
  }

  return grouped;
}

export default async function HomePage() {
  const grouped = await getGamesByCategory();
  const totalGames =
    grouped.BALOTO.length + grouped.LOTERIA_TRADICIONAL.length + grouped.CHANCE.length;

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-gradient-to-b from-brand-700 to-brand-600 text-white">
          <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col gap-6 items-center text-center">
            <h1 className="text-3xl sm:text-4xl font-black max-w-2xl">
              Resultados reales de todas las loterías, chances y el Baloto de
              Colombia
            </h1>
            <p className="text-brand-100 max-w-xl text-lg">
              Busca por voz o escribiendo. Te leemos el resultado en voz alta:
              lotería, fecha, número ganador y premio mayor.
            </p>
            <div className="w-full max-w-2xl">
              <SearchBar autoFocus />
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col gap-12">
          {totalGames === 0 && (
            <div className="card text-center py-10 flex flex-col gap-2 items-center">
              <p className="text-xl font-bold">
                Todavía no hay loterías cargadas
              </p>
              <p className="text-neutral-500 max-w-md">
                Parece que la base de datos aún no tiene el catálogo inicial.
                Ejecuta <code className="bg-neutral-100 px-1.5 py-0.5 rounded">npm run db:seed</code>{" "}
                y luego <code className="bg-neutral-100 px-1.5 py-0.5 rounded">npm run scrape</code>{" "}
                para traer los primeros resultados.
              </p>
            </div>
          )}
          <div id="baloto">
            <GameList
              title={CATEGORY_LABEL.BALOTO}
              description={CATEGORY_DESCRIPTION.BALOTO}
              games={grouped.BALOTO}
            />
          </div>
          <div id="loterias">
            <GameList
              title={CATEGORY_LABEL.LOTERIA_TRADICIONAL}
              description={CATEGORY_DESCRIPTION.LOTERIA_TRADICIONAL}
              games={grouped.LOTERIA_TRADICIONAL}
            />
          </div>
          <div id="chances">
            <GameList
              title={CATEGORY_LABEL.CHANCE}
              description={CATEGORY_DESCRIPTION.CHANCE}
              games={grouped.CHANCE}
            />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
