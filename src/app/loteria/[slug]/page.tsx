import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { toDrawResultDTO } from "@/lib/dto";
import { computeNextDrawDate, formatDateEs } from "@/lib/nextDraw";
import { formatCOP } from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { VoiceResultAnnouncer } from "@/components/VoiceResultAnnouncer";
import { CalendarIcon } from "@/components/icons";
import { CATEGORY_LABEL } from "@/lib/game-labels";

export const revalidate = 60;

async function getGameDetail(slug: string) {
  const game = await prisma.game.findUnique({
    where: { slug },
    include: {
      results: { orderBy: { drawDate: "desc" }, take: 30 },
    },
  });
  return game;
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const game = await getGameDetail(params.slug);
  if (!game) return { title: "Lotería no encontrada" };
  return {
    title: `${game.name} — Resultado de hoy y sorteos anteriores`,
    description: `Resultado más reciente de ${game.name}, número ganador, premio mayor en pesos colombianos, próximo sorteo y resultados anteriores.`,
  };
}

export default async function GameDetailPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { voz?: string };
}) {
  const game = await getGameDetail(params.slug);
  if (!game || !game.isActive) notFound();

  const [latest, ...previous] = game.results.map(toDrawResultDTO);
  const nextDrawISO =
    game.nextDrawDate?.toISOString().slice(0, 10) ??
    computeNextDrawDate(game.drawDays);

  const autoPlay = searchParams.voz === "1";

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="max-w-4xl mx-auto px-4 py-8 flex flex-col gap-8">
          <nav className="text-sm text-neutral-500">
            <Link href="/" className="hover:text-brand-700">
              Inicio
            </Link>
            <span className="mx-2">/</span>
            <span>{CATEGORY_LABEL[game.category]}</span>
            <span className="mx-2">/</span>
            <span className="font-semibold text-neutral-700">{game.name}</span>
          </nav>

          <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black">{game.name}</h1>
              {game.region && <p className="text-neutral-500">{game.region}</p>}
            </div>
            <VoiceResultAnnouncer
              gameName={game.name}
              result={latest ?? null}
              autoPlay={autoPlay}
            />
          </header>

          <section className="card flex flex-col gap-3">
            <p className="text-2xs uppercase font-bold text-brand-600">
              Resultado más reciente
            </p>
            {latest ? (
              <>
                <p className="text-neutral-500">{formatDateEs(latest.drawDate)}</p>
                <p className="text-5xl font-extrabold tracking-wide text-brand-700">
                  {latest.winningNumber}
                </p>
                {latest.series && (
                  <p className="text-neutral-600 text-lg">Serie {latest.series}</p>
                )}
                {latest.mainPrize && (
                  <p className="text-xl font-bold text-emerald-700">
                    Premio mayor: {formatCOP(latest.mainPrize)}
                  </p>
                )}
                {latest.sourceUrl && (
                  <a
                    href={latest.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="text-sm text-neutral-400 hover:text-brand-600 underline"
                  >
                    Ver fuente original
                  </a>
                )}
              </>
            ) : (
              <p className="text-neutral-500 italic">
                Todavía no tenemos un resultado registrado para {game.name}.
                Vuelve pronto.
              </p>
            )}
          </section>

          {nextDrawISO && (
            <section className="card flex items-center gap-4">
              <CalendarIcon className="w-10 h-10 text-brand-600 shrink-0" />
              <div>
                <p className="text-2xs uppercase font-bold text-neutral-400">
                  Próximo sorteo
                </p>
                <p className="text-xl font-bold">{formatDateEs(nextDrawISO)}</p>
                {game.nextDrawPrizeText && (
                  <p className="text-emerald-700 font-semibold">
                    Acumulado estimado: {game.nextDrawPrizeText}
                  </p>
                )}
              </div>
            </section>
          )}

          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-extrabold">Sorteos anteriores</h2>
            {previous.length === 0 ? (
              <p className="text-neutral-500">
                Aún no tenemos histórico de sorteos anteriores para {game.name}.
              </p>
            ) : (
              <div className="card divide-y divide-neutral-100 p-0 overflow-hidden">
                {previous.map((result) => (
                  <div
                    key={result.id}
                    className="flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <div>
                      <p className="font-semibold">{formatDateEs(result.drawDate)}</p>
                      {result.series && (
                        <p className="text-sm text-neutral-500">
                          Serie {result.series}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-brand-700 tracking-wide">
                        {result.winningNumber}
                      </p>
                      {result.mainPrize && (
                        <p className="text-sm text-emerald-700 font-semibold">
                          {formatCOP(result.mainPrize)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
