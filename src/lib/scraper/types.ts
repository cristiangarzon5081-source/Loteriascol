/** Tipos compartidos por el módulo de scraping. */

export type SourceKey = "loteriasdehoy" | "resultadodelaloteria";

/** Resultado crudo extraído de una fuente, antes de asociarlo a un Game de la BD. */
export interface ScrapedResult {
  /** Etiqueta/nombre del juego tal como aparece en la página fuente. */
  rawLabel: string;
  /** Fecha del sorteo ya normalizada a ISO (YYYY-MM-DD), o null si no se pudo determinar. */
  drawDateISO: string | null;
  /** Número ganador tal como se muestra (puede incluir guiones/espacios). */
  winningNumber: string | null;
  /** Serie del sorteo (loterías tradicionales), si aplica. */
  series: string | null;
  /** Texto del premio mayor tal como aparece publicado, ej: "$46.800.000.000". */
  prizeText: string | null;
  /** Premio mayor parseado a entero de pesos colombianos, si fue posible. */
  prizeAmount: bigint | null;
  /** Fecha del próximo sorteo, si la página la publica explícitamente. */
  nextDrawDateISO: string | null;
  /** Texto del premio/acumulado del próximo sorteo, si se publica. */
  nextDrawPrizeText: string | null;
}

/** Resultado de intentar scrapear una fuente completa. */
export interface SourceFetchOutcome {
  sourceKey: SourceKey;
  sourceUrl: string;
  ok: boolean;
  error?: string;
  results: ScrapedResult[];
}
