"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { GameSummaryDTO } from "@/lib/dto";
import { GameCard } from "./GameCard";
import { VoiceResultAnnouncer } from "./VoiceResultAnnouncer";
import { formatDateEs } from "@/lib/nextDraw";
import { formatCOP } from "@/lib/format";

interface SearchApiResponse {
  query: string;
  results: GameSummaryDTO[];
  error?: string;
}

/**
 * Muestra los resultados de búsqueda para el término `q`. Si hay una única
 * coincidencia clara (o la mejor coincidencia es muy superior a las demás),
 * se muestra un panel de resultado destacado y el asistente de voz lo lee
 * automáticamente — pensado para que alguien que buscó por voz obtenga la
 * respuesta sin tener que leer nada en pantalla.
 */
export function SearchResults({ query }: { query: string }) {
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "error"; message: string }
    | { status: "success"; data: SearchApiResponse }
  >({ status: "loading" });

  useEffect(() => {
    if (!query) {
      setState({ status: "success", data: { query: "", results: [] } });
      return;
    }

    let cancelled = false;
    setState({ status: "loading" });

    fetch(`/api/search?q=${encodeURIComponent(query)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("No se pudo completar la búsqueda.");
        return res.json() as Promise<SearchApiResponse>;
      })
      .then((data) => {
        if (!cancelled) setState({ status: "success", data });
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            status: "error",
            message:
              err instanceof Error
                ? err.message
                : "No se pudo completar la búsqueda en este momento.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [query]);

  if (state.status === "loading") {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-neutral-500">
        <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
        <p className="text-lg">Buscando &ldquo;{query}&rdquo;...</p>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="card text-center py-10">
        <p className="text-lg text-red-600 font-semibold">{state.message}</p>
        <p className="text-neutral-500 mt-2">
          Verifica tu conexión a internet e intenta de nuevo.
        </p>
      </div>
    );
  }

  const { results } = state.data;

  if (results.length === 0) {
    return (
      <div className="card text-center py-10 flex flex-col gap-3 items-center">
        <p className="text-xl font-bold">
          No encontramos ninguna lotería, chance o Baloto llamado &ldquo;{query}&rdquo;
        </p>
        <p className="text-neutral-500">
          Intenta con otro nombre, o revisa la lista completa en la página
          principal.
        </p>
        <Link href="/" className="btn-primary mt-2">
          Ver todas las loterías
        </Link>
      </div>
    );
  }

  const [top, ...rest] = results;

  return (
    <div className="flex flex-col gap-8">
      <section className="card flex flex-col gap-4 border-2 border-brand-200">
        <p className="text-2xs uppercase font-bold text-brand-600">
          Mejor resultado para tu búsqueda
        </p>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black">{top.name}</h2>
            {top.region && <p className="text-neutral-500">{top.region}</p>}
          </div>
          <VoiceResultAnnouncer
            gameName={top.name}
            result={top.latestResult}
            autoPlay
          />
        </div>

        {top.latestResult ? (
          <div className="flex flex-col gap-1 border-t border-neutral-100 pt-4">
            <p className="text-2xs uppercase font-semibold text-neutral-400">
              Resultado más reciente · {formatDateEs(top.latestResult.drawDate)}
            </p>
            <p className="text-4xl font-extrabold tracking-wide text-brand-700">
              {top.latestResult.winningNumber}
            </p>
            {top.latestResult.series && (
              <p className="text-neutral-600">Serie {top.latestResult.series}</p>
            )}
            {top.latestResult.mainPrize && (
              <p className="text-lg font-semibold text-emerald-700">
                Premio mayor: {formatCOP(top.latestResult.mainPrize)}
              </p>
            )}
          </div>
        ) : (
          <p className="text-neutral-500 italic">
            Aún no tenemos un resultado registrado para esta lotería.
          </p>
        )}

        {top.nextDrawDate && (
          <p className="text-neutral-600 border-t border-neutral-100 pt-3">
            Próximo sorteo:{" "}
            <span className="font-semibold">{formatDateEs(top.nextDrawDate)}</span>
          </p>
        )}

        <Link href={`/loteria/${top.slug}`} className="btn-secondary self-start">
          Ver histórico completo
        </Link>
      </section>

      {rest.length > 0 && (
        <section className="flex flex-col gap-4">
          <h3 className="text-xl font-bold text-neutral-700">
            Otras coincidencias
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rest.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
