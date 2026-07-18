/**
 * Ejecuta el scraping de todas las loterías/chances/Baloto de forma manual.
 * Uso: npm run scrape
 */
import { runScrapeForAllGames } from "@/lib/scraper";

async function main() {
  console.log("Iniciando scraping manual...");
  const summary = await runScrapeForAllGames("manual-cli");
  console.log(JSON.stringify(summary, null, 2));
  if (summary.errorsCount > 0) {
    console.warn(`Se registraron ${summary.errorsCount} errores/advertencias. Revisa errorsDetail arriba.`);
  }
  console.log(`Resultados guardados: ${summary.resultsSaved}/${summary.gamesTotal}`);
}

main()
  .catch((err) => {
    console.error("Error fatal ejecutando el scraper:", err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
