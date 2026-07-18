/**
 * Calcula la fecha del próximo sorteo de un juego a partir de sus días de
 * sorteo configurados (drawDays), como respaldo cuando la fuente scrapeada
 * no publica explícitamente la fecha del próximo sorteo.
 */

const BOGOTA_OFFSET_HOURS = -5; // America/Bogota no tiene horario de verano

/** Fecha/hora actual en America/Bogota. */
export function nowInBogota(): Date {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
  return new Date(utcMs + BOGOTA_OFFSET_HOURS * 60 * 60_000);
}

/**
 * Dado un arreglo de días de sorteo (0=domingo..6=sábado) y opcionalmente
 * la fecha del último sorteo conocido, calcula la próxima fecha (ISO
 * YYYY-MM-DD) en que cae un día de sorteo, a partir de hoy (Bogotá).
 */
export function computeNextDrawDate(
  drawDays: number[],
  fromDate: Date = nowInBogota()
): string | null {
  if (!drawDays || drawDays.length === 0) return null;

  const daySet = new Set(drawDays);
  const base = new Date(fromDate);
  base.setHours(0, 0, 0, 0);

  for (let i = 0; i <= 7; i++) {
    const candidate = new Date(base);
    candidate.setDate(base.getDate() + i);
    if (daySet.has(candidate.getDay())) {
      return candidate.toISOString().slice(0, 10);
    }
  }
  return null;
}

const DIAS_SEMANA = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];

const MESES_ES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** Formatea una fecha ISO (YYYY-MM-DD) como texto en español, ej:
 * "jueves 16 de julio de 2026". */
export function formatDateEs(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const diaSemana = DIAS_SEMANA[date.getUTCDay()];
  const mes = MESES_ES[date.getUTCMonth()];
  return `${diaSemana} ${d} de ${mes} de ${y}`;
}
