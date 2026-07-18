/** Utilidad de fetch con timeout, headers de navegador y reintentos simples. */

const DEFAULT_TIMEOUT_MS = 15_000;
const DEFAULT_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

export async function fetchHtml(
  url: string,
  opts: { timeoutMs?: number; retries?: number } = {}
): Promise<string> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, retries = 2 } = opts;

  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          "User-Agent": DEFAULT_UA,
          "Accept-Language": "es-CO,es;q=0.9,en;q=0.5",
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        },
        // Vercel/Next fetch cache: siempre traer contenido fresco al scrapear
        cache: "no-store",
      });
      clearTimeout(timer);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status} al obtener ${url}`);
      }
      return await res.text();
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`No se pudo obtener ${url}`);
}
