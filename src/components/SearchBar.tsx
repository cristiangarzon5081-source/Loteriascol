"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { MicIcon, SearchIcon } from "./icons";

export function SearchBar({ autoFocus = false }: { autoFocus?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");

  const { isSupported, isListening, interimTranscript, error, start, stop } =
    useSpeechRecognition({
      onFinalResult: (transcript) => {
        setValue(transcript);
        goToSearch(transcript);
      },
    });

  function goToSearch(query: string) {
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/buscar?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          goToSearch(value);
        }}
        className="flex items-stretch gap-2 w-full"
      >
        <div className="relative flex-1">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-neutral-400" />
          <input
            autoFocus={autoFocus}
            value={isListening ? interimTranscript : value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Busca tu lotería, chance o Baloto..."
            aria-label="Buscar lotería, chance o Baloto"
            className="w-full rounded-xl border-2 border-neutral-200 bg-white py-4 pl-12 pr-4 text-lg font-medium placeholder:text-neutral-400 focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
          />
        </div>

        {isSupported && (
          <button
            type="button"
            onClick={isListening ? stop : start}
            aria-label={isListening ? "Detener búsqueda por voz" : "Buscar por voz"}
            className={`shrink-0 rounded-xl px-5 flex items-center justify-center transition ${
              isListening
                ? "bg-red-600 text-white listening-pulse"
                : "bg-brand-600 text-white hover:bg-brand-700"
            }`}
          >
            <MicIcon className="w-6 h-6" />
          </button>
        )}

        <button type="submit" className="btn-primary shrink-0">
          Buscar
        </button>
      </form>

      {isListening && (
        <p className="text-brand-700 font-semibold flex items-center gap-2 px-1">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
          Escuchando... di el nombre de la lotería o el chance
        </p>
      )}

      {error && <p className="text-red-600 font-medium px-1">{error}</p>}

      {!isSupported && (
        <p className="text-neutral-400 text-sm px-1">
          La búsqueda por voz no está disponible en este navegador. Puedes
          escribir el nombre de la lotería arriba.
        </p>
      )}
    </div>
  );
}
