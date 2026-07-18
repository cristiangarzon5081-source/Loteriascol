"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Hook de reconocimiento de voz en español (Colombia) usando la Web Speech
 * API del navegador. Pensado para máxima precisión con usuarios que no
 * saben leer: usa `continuous=false` e `interimResults=true` para mostrar
 * feedback en vivo, y permite reintentar fácilmente si no se entendió bien.
 */

interface UseSpeechRecognitionOptions {
  onFinalResult?: (transcript: string) => void;
  lang?: string;
}

interface UseSpeechRecognitionResult {
  isSupported: boolean;
  isListening: boolean;
  interimTranscript: string;
  error: string | null;
  start: () => void;
  stop: () => void;
}

// Tipos mínimos para la Web Speech API, que no siempre viene en los tipos
// estándar de TypeScript/DOM.
type SpeechRecognitionResultLike = {
  isFinal: boolean;
  0: { transcript: string; confidence: number };
};
type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};
type SpeechRecognitionErrorEventLike = { error: string; message?: string };
interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

function getSpeechRecognitionCtor():
  | (new () => SpeechRecognitionLike)
  | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function useSpeechRecognition(
  options: UseSpeechRecognitionOptions = {}
): UseSpeechRecognitionResult {
  const { onFinalResult, lang = "es-CO" } = options;
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const onFinalResultRef = useRef(onFinalResult);
  onFinalResultRef.current = onFinalResult;

  useEffect(() => {
    setIsSupported(getSpeechRecognitionCtor() !== null);
  }, []);

  const start = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setError(
        "Tu navegador no soporta búsqueda por voz. Prueba con Chrome o Safari actualizado."
      );
      return;
    }

    setError(null);
    setInterimTranscript("");

    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const bestAlternative = result[0]?.transcript ?? "";
        if (result.isFinal) {
          finalText += bestAlternative;
        } else {
          interimText += bestAlternative;
        }
      }

      if (interimText) setInterimTranscript(interimText);
      if (finalText.trim()) {
        setInterimTranscript(finalText);
        onFinalResultRef.current?.(finalText.trim());
      }
    };

    recognition.onerror = (event) => {
      const messages: Record<string, string> = {
        "no-speech": "No te escuché bien. Intenta hablar más cerca del micrófono.",
        "audio-capture": "No se encontró un micrófono disponible.",
        "not-allowed":
          "Necesitamos permiso del micrófono para buscar por voz. Revisa los permisos del navegador.",
      };
      setError(messages[event.error] ?? "Hubo un problema escuchando. Intenta de nuevo.");
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [lang]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  return { isSupported, isListening, interimTranscript, error, start, stop };
}
