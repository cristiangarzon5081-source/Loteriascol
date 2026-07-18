import { NextResponse } from "next/server";
import { runScrapeForAllGames } from "@/lib/scraper";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // hasta 5 minutos, el scraping de ~40 juegos puede tardar

/**
 * GET /api/cron/scrape
 *
 * Endpoint invocado por Vercel Cron (ver vercel.json) para actualizar los
 * resultados de todas las loterías/chances/Baloto periódicamente. Protegido
 * con CRON_SECRET para que no pueda ser disparado por cualquiera.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const expected = `Bearer ${process.env.CRON_SECRET}`;

  if (!process.env.CRON_SECRET || authHeader !== expected) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const summary = await runScrapeForAllGames("cron");
    return NextResponse.json({ ok: true, summary });
  } catch (err) {
    console.error("Error en el cron de scraping:", err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
