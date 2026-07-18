/**
 * Utilidades para normalizar texto en español proveniente de las páginas
 * fuente: fechas, montos en pesos colombianos y secuencias de dígitos.
 */

const MESES: Record<string, number> = {
  enero: 0,
  febrero: 1,
  marzo: 2,
  abril: 3,
  mayo: 4,
  junio: 5,
  julio: 6,
  agosto: 7,
  septiembre: 8,
  setiembre: 8,
  octubre: 9,
  noviembre: 10,
  diciembre: 11,
};

/** Quita tildes y pasa a minúsculas para comparar/buscar texto en español. */
export function foldText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Intenta interpretar una fecha en español en varios formatos comunes:
 * - "16 de julio de 2026"
 * - "jueves 16 de julio de 2026"
 * - "16/07/2026" o "16-07-2026"
 * - "2026-07-16"
 * Devuelve la fecha en ISO (YYYY-MM-DD) o null si no reconoce el formato.
 */
export function parseSpanishDate(rawText: string, referenceYear?: number): string | null {
  const text = foldText(rawText);

  // Formato ISO: 2026-07-16
  const isoMatch = text.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${y}-${m}-${d}`;
  }

  // Formato dd/mm/yyyy o dd-mm-yyyy
  const slashMatch = text.match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b/);
  if (slashMatch) {
    const [, d, m, y] = slashMatch;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }

  // Formato "16 de julio de 2026" (el año es opcional; si falta, se usa referenceYear)
  const longMatch = text.match(
    /\b(\d{1,2})\s+de\s+([a-z]+)(?:\s+de\s+(\d{4}))?\b/
  );
  if (longMatch) {
    const [, dayStr, monthStr, yearStr] = longMatch;
    const month = MESES[monthStr];
    if (month !== undefined) {
      const year = yearStr ? parseInt(yearStr, 10) : referenceYear ?? new Date().getFullYear();
      const day = parseInt(dayStr, 10);
      const mm = String(month + 1).padStart(2, "0");
      const dd = String(day).padStart(2, "0");
      return `${year}-${mm}-${dd}`;
    }
  }

  return null;
}

/**
 * Convierte un texto de monto en pesos colombianos a un entero (BigInt).
 * Soporta formatos como:
 * - "$46.800.000.000"
 * - "$46,800,000,000"
 * - "46.800 millones" / "9 mil millones"
 * - "$9.000'000.000"
 */
export function parseCopAmount(rawText: string): bigint | null {
  if (!rawText) return null;
  const text = foldText(rawText);

  // "X mil millones"
  const milMillones = text.match(/([\d.,]+)\s*mil\s*millones/);
  if (milMillones) {
    const n = parseFloat(milMillones[1].replace(/\./g, "").replace(",", "."));
    if (!isNaN(n)) return BigInt(Math.round(n * 1_000_000_000));
  }

  // "X millones"
  const millones = text.match(/([\d.,]+)\s*millones/);
  if (millones) {
    const n = parseFloat(millones[1].replace(/\./g, "").replace(",", "."));
    if (!isNaN(n)) return BigInt(Math.round(n * 1_000_000));
  }

  // Número plano con separadores de miles: $46.800.000.000 o 46,800,000,000
  const digitsOnly = text.replace(/[^0-9]/g, "");
  if (digitsOnly.length >= 5) {
    try {
      return BigInt(digitsOnly);
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Extrae la primera secuencia "tipo número ganador" de un texto: uno o más
 * grupos de dígitos separados por guion, punto o espacio, ej "04-11-22-28-35-06"
 * o un número de 3-4 dígitos para chances, ej "7532".
 */
export function extractWinningNumber(rawText: string): string | null {
  const match = rawText.match(/\b\d{1,2}(?:[\s\-.]\d{1,2}){1,5}\b/);
  if (match) return match[0].replace(/\s+/g, "-");

  const singleGroup = rawText.match(/\b\d{3,4}\b/);
  if (singleGroup) return singleGroup[0];

  return null;
}

/** Extrae una serie de lotería tradicional, ej "Serie 200" -> "200". */
export function extractSeries(rawText: string): string | null {
  const match = foldText(rawText).match(/serie\s*n?°?\s*(\d{2,4})/);
  return match ? match[1] : null;
}
