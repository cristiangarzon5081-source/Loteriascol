/** Utilidades de formato para mostrar y leer en voz alta valores en pesos colombianos. */

/** Formatea un BigInt/number como pesos colombianos, ej: 46800000000 -> "$46.800.000.000". */
export function formatCOP(amount: bigint | number | null | undefined): string {
  if (amount === null || amount === undefined) return "No disponible";
  const n = typeof amount === "bigint" ? Number(amount) : amount;
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(n);
}

/**
 * Convierte un monto en pesos a una frase hablada más natural para el
 * asistente de voz, ej: 46800000000 -> "46 mil 800 millones de pesos".
 * Si no se puede simplificar, cae a la lectura del monto formateado.
 */
export function formatCOPForSpeech(amount: bigint | number | null | undefined): string {
  if (amount === null || amount === undefined) return "no disponible por el momento";
  const n = typeof amount === "bigint" ? Number(amount) : amount;

  if (n >= 1_000_000_000) {
    const milMillones = n / 1_000_000_000;
    const redondeado = Math.round(milMillones * 10) / 10;
    return `${redondeado.toLocaleString("es-CO")} mil millones de pesos`;
  }
  if (n >= 1_000_000) {
    const millones = Math.round(n / 1_000_000);
    return `${millones.toLocaleString("es-CO")} millones de pesos`;
  }
  return `${n.toLocaleString("es-CO")} pesos`;
}

/** Convierte "04-11-22-28-35-06" en "cuatro, once, veintidós, veintiocho, treinta y cinco, seis"
 * de forma simple para lectura en voz (se apoya en el propio motor TTS para números, aquí solo
 * separamos con comas y la palabra "y" antes del último para que suene natural). */
export function formatWinningNumberForSpeech(winningNumber: string): string {
  const parts = winningNumber.split(/[-\s]+/).filter(Boolean);
  if (parts.length <= 1) return winningNumber;
  if (parts.length === 2) return `${parts[0]} y ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")} y ${parts[parts.length - 1]}`;
}
