# LoteriasCol

App web (PWA) con resultados de todas las loterías tradicionales, chances y
el Baloto de Colombia. Incluye buscador por texto, **buscador por voz** y un
**asistente de voz** que lee en voz alta el nombre de la lotería, la fecha,
el número ganador y el premio mayor en pesos colombianos — pensada para que
también la puedan usar personas que no saben leer.

## Índice

- [Stack técnico](#stack-técnico)
- [⚠️ Léeme primero: sobre las fuentes de datos](#️-léeme-primero-sobre-las-fuentes-de-datos)
- [Puesta en marcha en local](#puesta-en-marcha-en-local)
- [Variables de entorno](#variables-de-entorno)
- [Actualizar resultados (scraping)](#actualizar-resultados-scraping)
- [Despliegue en Vercel](#despliegue-en-vercel)
- [Ajustar las fuentes de datos (muy importante)](#ajustar-las-fuentes-de-datos-muy-importante)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Agregar una nueva lotería o chance](#agregar-una-nueva-lotería-o-chance)
- [Buscador y asistente de voz](#buscador-y-asistente-de-voz)
- [Limitaciones conocidas](#limitaciones-conocidas)

## Stack técnico

- **Next.js 14** (App Router) + **TypeScript** + **Tailwind CSS**
- **Prisma** + **PostgreSQL** (base de datos propia con el histórico de resultados)
- **cheerio** para el scraping de HTML
- **Web Speech API** del navegador (reconocimiento y síntesis de voz), sin
  servicios de pago
- PWA instalable (manifest + service worker)
- Pensado para desplegarse en **Vercel**

## ⚠️ Léeme primero: sobre las fuentes de datos

Colombia no tiene una API pública y oficial de resultados de loterías (a
diferencia, por ejemplo, de la API de la Caixa en Brasil). Por eso esta app
usa un **backend propio de scraping** que consulta periódicamente 2 sitios
que el usuario indicó como fuentes confiables:

- `loteriasdehoy.com`
- `resultadodelaloteria.com`

**Importante:** este proyecto fue desarrollado en un entorno sin acceso a
internet abierto, así que no fue posible inspeccionar en vivo el HTML real
de esas páginas para mapear selectores CSS exactos. El scraper (en
`src/lib/scraper/parsers/`) usa una estrategia robusta pero genérica:
recorre bloques de texto (tarjetas, filas de tabla, listas) y usa
expresiones regulares para reconocer nombres de juego, fechas, números
ganadores y montos en pesos — en vez de depender de una clase CSS exacta
que podría no ser correcta hoy.

**Antes de usar la app en producción, dedica un momento a validar y ajustar
el scraper** (ver sección [Ajustar las fuentes de datos](#ajustar-las-fuentes-de-datos-muy-importante)
más abajo). Es normal y esperado tener que hacer este ajuste una vez con
los sitios reales delante.

## Puesta en marcha en local

Requisitos: Node.js 18+ y una base de datos PostgreSQL (puede ser local,
[Neon](https://neon.tech), [Supabase](https://supabase.com) o Vercel Postgres).

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Edita .env y coloca tu DATABASE_URL real

# 3. Crear las tablas en la base de datos
npm run db:push

# 4. Cargar el catálogo de loterías, chances y Baloto
npm run db:seed

# 5. Traer los primeros resultados reales (scraping)
npm run scrape

# 6. Levantar la app
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Variables de entorno

Ver `.env.example`. Resumen:

| Variable | Para qué sirve |
|---|---|
| `DATABASE_URL` | Cadena de conexión a PostgreSQL |
| `CRON_SECRET` | Token secreto para proteger `/api/cron/scrape` (invéntate uno largo) |
| `NEXT_PUBLIC_SITE_URL` | URL pública de la app (para metadatos y PWA) |

## Actualizar resultados (scraping)

Hay 3 formas de disparar la actualización de resultados:

1. **Manual, en local o servidor:** `npm run scrape`
2. **Cron de Vercel** (`vercel.json`): llama a `GET /api/cron/scrape` una vez
   al día. **Nota:** el plan gratuito (Hobby) de Vercel solo permite
   ejecutar cron jobs **una vez por día**, aunque muchos chances y el Baloto
   tienen sorteos varias veces al día. Si necesitas actualizaciones más
   frecuentes sin pagar el plan Pro de Vercel, usa la opción 3.
3. **GitHub Actions** (`.github/workflows/scrape.yml`): workflow gratuito que
   llama al mismo endpoint cada 30 minutos. Para activarlo, agrega estos
   secrets en tu repositorio de GitHub (`Settings > Secrets and variables > Actions`):
   - `APP_BASE_URL`: la URL pública de tu app, ej. `https://loteriascol.vercel.app`
   - `CRON_SECRET`: el mismo valor que configuraste en Vercel

El endpoint `/api/cron/scrape` requiere el header
`Authorization: Bearer <CRON_SECRET>`; sin él responde `401`.

Cada corrida se registra en la tabla `ScrapeLog` (juegos procesados,
resultados guardados, errores) y el estado de cada fuente por juego se
guarda en `GameSource` (`status`, `lastError`, `lastSuccessAt`) — útil para
diagnosticar rápidamente si una fuente cambió su HTML.

## Despliegue en Vercel

1. Sube este repositorio a GitHub (ya está conectado).
2. En Vercel, importa el repositorio.
3. Configura las variables de entorno (`DATABASE_URL`, `CRON_SECRET`,
   `NEXT_PUBLIC_SITE_URL`) en el proyecto de Vercel.
4. Despliega. El primer build ejecuta `prisma generate` automáticamente
   (hook `postinstall`).
5. Ejecuta las migraciones y el seed contra la base de datos de producción:
   ```bash
   DATABASE_URL="tu-url-de-produccion" npm run db:push
   DATABASE_URL="tu-url-de-produccion" npm run db:seed
   DATABASE_URL="tu-url-de-produccion" npm run scrape
   ```
6. El cron de Vercel (`vercel.json`) empezará a ejecutarse automáticamente
   una vez al día. Si configuraste GitHub Actions, ese correrá cada 30 min.

## Ajustar las fuentes de datos (muy importante)

Cuando tengas la app desplegada (con acceso real a internet), sigue estos
pasos para verificar y afinar el scraper:

1. Ejecuta `npm run scrape` y revisa la salida en consola, especialmente
   `errorsDetail`. Si dice `"Ninguna fuente devolvió un resultado
   reconocible para este juego"` para muchos juegos, es señal de que hay
   que ajustar el parser.
2. Abre en el navegador la URL configurada para ese juego en
   `prisma/seed.ts` (campo `sourceUrl` dentro de `sources`). Verifica que
   sea la página correcta de resultados en `loteriasdehoy.com` o
   `resultadodelaloteria.com`; corrige la URL si hace falta.
3. Si la URL es correcta pero el scraper no encuentra el resultado, edita
   los parsers en:
   - `src/lib/scraper/parsers/loteriasdehoy.ts`
   - `src/lib/scraper/parsers/resultadodelaloteria.ts`

   Ajusta `CANDIDATE_BLOCK_SELECTORS` con la clase/estructura real que
   encuentres inspeccionando el HTML (botón derecho > "Inspeccionar" en el
   navegador) sobre el bloque que contiene el resultado.
4. Vuelve a correr `npm run scrape` y confirma que ahora sí se guardan los
   resultados (columna `resultsSaved` del resumen).

Como estas 2 fuentes deberían mostrar los mismos resultados oficiales, el
sistema ya está preparado para usar la segunda como respaldo automático si
la primera falla (ver `priority` en `GameSource`).

## Estructura del proyecto

```
prisma/
  schema.prisma        # Modelos: Game, GameSource, DrawResult, ScrapeLog
  seed.ts               # Catálogo de loterías, chances y Baloto de Colombia
scripts/
  run-scrape.ts          # Ejecuta el scraping manualmente (npm run scrape)
src/
  app/
    page.tsx             # Página principal (listas por categoría + buscador)
    buscar/page.tsx       # Resultados de búsqueda + asistente de voz
    loteria/[slug]/page.tsx  # Detalle de una lotería/chance/Baloto + histórico
    api/
      games/route.ts       # Listado de juegos
      games/[slug]/route.ts # Detalle de un juego
      search/route.ts       # Búsqueda por texto/voz
      cron/scrape/route.ts   # Endpoint invocado por el cron
  components/            # UI: buscador, tarjetas, asistente de voz, etc.
  hooks/
    useSpeechRecognition.ts # Buscador por voz (STT)
    useSpeechSynthesis.ts   # Asistente de voz (TTS)
  lib/
    scraper/              # Motor de scraping (fetch, parseo, orquestación)
    format.ts              # Formato de pesos colombianos (texto y voz)
    nextDraw.ts             # Cálculo del próximo sorteo
    dto.ts                  # Objetos de transferencia hacia el frontend
public/
  manifest.webmanifest
  sw.js                   # Service worker (PWA)
  icons/
```

## Agregar una nueva lotería o chance

Edita `prisma/seed.ts` y agrega un nuevo objeto al arreglo `games`, con su
`slug`, `name`, `category`, `drawDays`, `drawTime`, `aliases` (para que la
búsqueda y la voz lo reconozcan) y sus `sources`. Luego corre
`npm run db:seed` de nuevo (es idempotente, no duplica registros).

## Buscador y asistente de voz

- **Buscador por voz:** botón de micrófono en la barra de búsqueda, usa
  `SpeechRecognition` en español (`es-CO`). Muestra el texto reconocido en
  vivo y tolera variaciones (sin tildes, mayúsculas/minúsculas) gracias a la
  normalización de texto en `src/lib/scraper/normalize.ts` (`foldText`).
- **Asistente de voz:** al entrar a `/buscar?q=...` con una coincidencia
  clara, o al abrir la página de detalle con `?voz=1`, se lee
  automáticamente: nombre de la lotería, fecha del sorteo, número ganador y
  premio mayor en pesos colombianos (`src/components/VoiceResultAnnouncer.tsx`).
- Ambas funciones dependen de la Web Speech API del navegador. Funcionan
  mejor en Chrome/Edge/Safari actualizados; en navegadores sin soporte, la
  app sigue funcionando por completo con texto.

## Limitaciones conocidas

- Los selectores del scraper deben validarse/ajustarse contra el HTML real
  de las 2 fuentes (ver sección de ajuste arriba) — no se pudo hacer esto
  durante el desarrollo inicial por falta de acceso a internet en el
  entorno de build.
- El cron de Vercel en el plan Hobby solo corre una vez al día; para
  actualizaciones más frecuentes usa el workflow de GitHub Actions incluido
  o el plan Pro de Vercel.
- El reconocimiento y la síntesis de voz dependen del navegador del
  usuario; no funcionan en navegadores muy antiguos o sin soporte de Web
  Speech API.
- Siempre verifica tu premio directamente con la fuente oficial de cada
  lotería antes de reclamarlo.
