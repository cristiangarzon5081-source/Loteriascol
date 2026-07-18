import * as cheerio from "cheerio";
import type { ScrapedResult } from "../types";
import {
  extractSeries,
  extractWinningNumber,
  parseCopAmount,
  parseSpanishDate,
} from "../normalize";

/**
 * Parser para resultadodelaloteria.com
 *
 * Misma limitación de desarrollo que loteriasdehoy.ts: no se pudo inspeccionar
 * el HTML real desde este entorno. Se usa la misma estrategia genérica de
 * "bloques de resultado" basada en texto (nombre de juego + fecha + número),
 * en vez de selectores CSS frágiles. Ajustar `CANDIDATE_BLOCK_SELECTORS`
 * cuando se verifique el HTML real en producción.
 */

const CANDIDATE_BLOCK_SELECTORS = [
  "[class*='resultado']",
  "[class*='result']",
  "[class*='sorteo']",
  "[class*='card']",
  "table tr",
  "li",
  "article",
  "section",
];

export function parseResultadoDeLaLoteria(html: string): ScrapedResult[] {
  const $ = cheerio.load(html);
  const results: ScrapedResult[] = [];
  const seenBlocks = new Set<string>();

  for (const selector of CANDIDATE_BLOCK_SELECTORS) {
    $(selector).each((_, el) => {
      const block = $(el);
      const text = block.text().replace(/\s+/g, " ").trim();
      if (!text || text.length < 6 || text.length > 600) return;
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
