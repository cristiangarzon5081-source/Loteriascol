import * as cheerio from "cheerio";
import type { ScrapedResult } from "../types";
import {
  extractSeries,
  extractWinningNumber,
  foldText,
  parseCopAmount,
  parseSpanishDate,
} from "../normalize";

/**
 * Parser para loteriasdehoy.com
 *
 * NOTA DE MANTENIMIENTO: no fue posible inspeccionar el HTML real de este
 * sitio durante el desarrollo inicial (el entorno de build no tenía acceso
 * a internet abierto). Esta implementación usa una estrategia robusta de
 * "bloques de resultado": busca contenedores repetidos (tarjetas/filas de
 * tabla) que tengan un nombre de juego reconocible + una fecha + un número,
 * en vez de depender de una clase CSS exacta. Si el sitio cambia de
 * estructura, ajustar los selectores candidatos en `CANDIDATE_BLOCK_SELECTORS`
 * y, si es necesario, agregar nuevos alias en prisma/seed.ts.
 *
 * Se registra en cada corrida (ver runScrape.ts) cuántos bloques se
 * encontraron y cuántos se pudieron interpretar, para poder diagnosticar
 * rápidamente si algo dejó de funcionar.
 */

const CANDIDATE_BLOCK_SELECTORS = [
  "[class*='resultado']",
  "[class*='result']",
  "[class*='card']",
  "table tr",
  "li",
  "article",
];

export function parseLoteriasDeHoy(html: string): ScrapedResult[] {
  const $ = cheerio.load(html);
  const results: ScrapedResult[] = [];
  const seenBlocks = new Set<string>();

  for (const selector of CANDIDATE_BLOCK_SELECTORS) {
    $(selector).each((_, el) => {
      const block = $(el);
      const text = block.text().replace(/\s+/g, " ").trim();
      if (!text || text.length < 6 || text.length > 600) return;

      // Evitar procesar el mismo bloque de texto dos veces si varios
      // selectores coinciden con el mismo contenido (ej: table tr y td).
      if (seenBlocks.has(text)) return;

      const winningNumber = extractWinningNumber(text);
      if (!winningNumber) return;

      const drawDateISO = parseSpanishDate(text);
      const series = extractSeries(text);
      const prizeMatch = text.match(/\$[\d.,]+(?:\s*millones)?/i);
      const prizeText = prizeMatch ? prizeMatch[0] : null;
      const prizeAmount = prizeText ? parseCopAmount(prizeText) : null;

      seenBlocks.add(text);

      results.push({
        rawLabel: text.slice(0, 120),
        drawDateISO,
        winningNumber,
        series,
        prizeText,
        prizeAmount,
        nextDrawDateISO: null,
        nextDrawPrizeText: null,
      });
    });
  }

  return results;
}

/**
 * Busca, dentro de los resultados ya extraídos de la página, el que mejor
 * corresponde a un juego dado, comparando el texto del bloque contra el
 * nombre y los alias del juego.
 */
export function matchResultToGame(
  results: ScrapedResult[],
  gameNameOrAliases: string[]
): ScrapedResult | null {
  const foldedAliases = gameNameOrAliases.map(foldText);

  for (const result of results) {
    const foldedLabel = foldText(result.rawLabel);
    if (foldedAliases.some((alias) => foldedLabel.includes(alias))) {
      return result;
    }
  }
  return null;
}
