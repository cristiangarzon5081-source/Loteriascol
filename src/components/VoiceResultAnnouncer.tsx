"use client";

import { useEffect, useRef } from "react";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import {
  formatCOPForSpeech,
  formatWinningNumberForSpeech,
} from "@/lib/format";
import { formatDateEs } from "@/lib/nextDraw";
import type { DrawResultDTO } from "@/lib/dto";
import { SpeakerIcon, SpeakerOffIcon } from "./icons";

/**
 * Construye el texto que el asistente de voz lee en voz alta: nombre de la
 * lotería/chance, fecha del sorteo, número ganador y premio mayor en pesos
 * colombianos, tal como lo pidió el usuario.
 */
export function buildResultAnnouncement(
  gameName: string,
  result: DrawResultDTO | null
): string {
  if (!result) {
    return `No encontramos todavía un resultado registrado para ${gameName}. Vuelve a intentarlo más tarde.`;
  }

  const fecha = formatDateEs(result.drawDate);
  const numero = formatWinningNumberForSpeech(result.winningNumber);
  const premio = result.mainPrize
    ? formatCOPForSpeech(BigInt(result.mainPrize))
    : null;

  let text = `${gameName}. Resultado del ${fecha}. Número ganador: ${numero}.`;
  if (result.series) {
    text += ` Serie ${result.series}.`;
  }
  if (premio) {
    text += ` El premio mayor fue de ${premio}.`;
  }
  return text;
}

/**
 * Componente de asistente de voz: lee automáticamente el resultado al
 * montarse (cuando `autoPlay` es true, por ejemplo al entrar desde una
 * búsqueda), y siempre muestra un botón para repetir la lectura o
 * silenciarla manualmente.
 */
export function VoiceResultAnnouncer({
  gameName,
  result,
  autoPlay = false,
}: {
  gameName: string;
  result: DrawResultDTO | null;
  autoPlay?: boolean;
}) {
  const { speak, stop, isSpeaking, isSupported } = useSpeechSynthesis();
  const hasAutoPlayed = useRef(false);

  useEffect(() => {
    if (autoPlay && !hasAutoPlayed.current && isSupported) {
      hasAutoPlayed.current = true;
      const text = buildResultAnnouncement(gameName, result);
      // Pequeño delay para asegurar que las voces del navegador ya cargaron.
      const timer = setTimeout(() => speak(text), 300);
      return () => clearTimeout(timer);
    }
  }, [autoPlay, gameName, result, speak, isSupported]);

  if (!isSupported) return null;

  return (
    <button
      type="button"
      onClick={() => {
        if (isSpeaking) {
          stop();
        } else {
          speak(buildResultAnnouncement(gameName, result));
        }
      }}
      className="btn-secondary"
      aria-label={isSpeaking ? "Detener lectura en voz alta" : "Escuchar resultado en voz alta"}
    >
      {isSpeaking ? (
        <>
          <SpeakerOffIcon className="w-5 h-5" /> Detener lectura
        </>
      ) : (
        <>
          <SpeakerIcon className="w-5 h-5" /> Escuchar resultado
        </>
      )}
    </button>
  );
}
