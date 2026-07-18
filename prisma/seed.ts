/**
 * Seed del catálogo de loterías, chances y Baloto de Colombia.
 *
 * IMPORTANTE sobre las URLs de las fuentes (sourceUrl):
 * No fue posible, desde este entorno de desarrollo, navegar en vivo por
 * loteriasdehoy.com y resultadodelaloteria.com (el sandbox no tiene acceso
 * a internet abierto). Las URLs configuradas abajo son las páginas de
 * categoría más probables según la estructura habitual de estos sitios
 * (una página que lista "todos los chances de hoy", una para "todas las
 * loterías", una para "baloto"). Al desplegar en Vercel (con internet
 * completo), el scraper (ver src/lib/scraper) registrará en ScrapeLog y en
 * GameSource.lastError cualquier URL que no corresponda, para poder
 * corregirla rápidamente. Ver README.md sección "Ajustar fuentes de datos".
 */
import { PrismaClient, GameCategory } from "@prisma/client";

const prisma = new PrismaClient();

type SeedSource = {
  sourceKey: "loteriasdehoy" | "resultadodelaloteria";
  sourceUrl: string;
  priority: number;
};

type SeedGame = {
  slug: string;
  name: string;
  shortName?: string;
  category: GameCategory;
  region?: string;
  drawDays: number[]; // 0=domingo ... 6=sábado
  drawTime?: string; // HH:mm America/Bogota
  sortOrder: number;
  aliases: string[];
  sources: SeedSource[];
};

const LOTERIASDEHOY_BALOTO = "https://www.loteriasdehoy.com/baloto";
const LOTERIASDEHOY_LOTERIAS = "https://www.loteriasdehoy.com/loterias";
const LOTERIASDEHOY_CHANCES = "https://www.loteriasdehoy.com/chances";

const RESULTADODELALOTERIA_BALOTO = "https://www.resultadodelaloteria.com/baloto";
const RESULTADODELALOTERIA_LOTERIAS = "https://www.resultadodelaloteria.com/loterias";
const RESULTADODELALOTERIA_CHANCES = "https://www.resultadodelaloteria.com/chances";

function balotoSources(): SeedSource[] {
  return [
    { sourceKey: "loteriasdehoy", sourceUrl: LOTERIASDEHOY_BALOTO, priority: 0 },
    { sourceKey: "resultadodelaloteria", sourceUrl: RESULTADODELALOTERIA_BALOTO, priority: 1 },
  ];
}
function loteriaSources(): SeedSource[] {
  return [
    { sourceKey: "loteriasdehoy", sourceUrl: LOTERIASDEHOY_LOTERIAS, priority: 0 },
    { sourceKey: "resultadodelaloteria", sourceUrl: RESULTADODELALOTERIA_LOTERIAS, priority: 1 },
  ];
}
function chanceSources(): SeedSource[] {
  return [
    { sourceKey: "loteriasdehoy", sourceUrl: LOTERIASDEHOY_CHANCES, priority: 0 },
    { sourceKey: "resultadodelaloteria", sourceUrl: RESULTADODELALOTERIA_CHANCES, priority: 1 },
  ];
}

const games: SeedGame[] = [
  // ------------------------- BALOTO -------------------------
  {
    slug: "baloto",
    name: "Baloto",
    category: GameCategory.BALOTO,
    region: "Nacional",
    drawDays: [3, 6], // miércoles y sábado
    drawTime: "22:30",
    sortOrder: 1,
    aliases: ["baloto", "el baloto", "baloto colombia"],
    sources: balotoSources(),
  },
  {
    slug: "baloto-revancha",
    name: "Baloto Revancha",
    shortName: "Revancha",
    category: GameCategory.BALOTO,
    region: "Nacional",
    drawDays: [3, 6],
    drawTime: "22:30",
    sortOrder: 2,
    aliases: ["revancha", "baloto revancha", "la revancha"],
    sources: balotoSources(),
  },
  {
    slug: "miloto",
    name: "MiLoto",
    category: GameCategory.BALOTO,
    region: "Nacional",
    drawDays: [4], // jueves
    drawTime: "22:00",
    sortOrder: 3,
    aliases: ["miloto", "mi loto"],
    sources: balotoSources(),
  },

  // ------------------------- LOTERÍAS TRADICIONALES -------------------------
  {
    slug: "loteria-de-bogota",
    name: "Lotería de Bogotá",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Bogotá D.C.",
    drawDays: [4], // jueves
    drawTime: "22:30",
    sortOrder: 10,
    aliases: ["loteria de bogota", "loteria bogota"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-de-medellin",
    name: "Lotería de Medellín",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Antioquia",
    drawDays: [5], // viernes
    drawTime: "22:30",
    sortOrder: 11,
    aliases: ["loteria de medellin", "loteria medellin"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-de-cundinamarca",
    name: "Lotería de Cundinamarca",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Cundinamarca",
    drawDays: [1], // lunes
    drawTime: "22:30",
    sortOrder: 12,
    aliases: ["loteria de cundinamarca", "loteria cundinamarca"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-del-tolima",
    name: "Lotería del Tolima",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Tolima",
    drawDays: [1], // lunes
    drawTime: "22:30",
    sortOrder: 13,
    aliases: ["loteria del tolima", "loteria tolima"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-de-boyaca",
    name: "Lotería de Boyacá",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Boyacá",
    drawDays: [3], // miércoles
    drawTime: "22:30",
    sortOrder: 14,
    aliases: ["loteria de boyaca", "loteria boyaca"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-del-huila",
    name: "Lotería del Huila",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Huila",
    drawDays: [3], // miércoles
    drawTime: "22:30",
    sortOrder: 15,
    aliases: ["loteria del huila", "loteria huila"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-de-manizales",
    name: "Lotería de Manizales",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Caldas",
    drawDays: [2], // martes
    drawTime: "22:30",
    sortOrder: 16,
    aliases: ["loteria de manizales", "loteria manizales"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-del-cauca",
    name: "Lotería del Cauca",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Cauca",
    drawDays: [6], // sábado
    drawTime: "22:30",
    sortOrder: 17,
    aliases: ["loteria del cauca", "loteria cauca"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-de-risaralda",
    name: "Lotería de Risaralda",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Risaralda",
    drawDays: [2], // martes
    drawTime: "22:30",
    sortOrder: 18,
    aliases: ["loteria de risaralda", "loteria risaralda"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-de-santander",
    name: "Lotería de Santander",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Santander",
    drawDays: [1], // lunes
    drawTime: "22:30",
    sortOrder: 19,
    aliases: ["loteria de santander", "loteria santander"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-del-meta",
    name: "Lotería del Meta",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Meta",
    drawDays: [5], // viernes
    drawTime: "22:30",
    sortOrder: 20,
    aliases: ["loteria del meta", "loteria meta"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-del-quindio",
    name: "Lotería del Quindío",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Quindío",
    drawDays: [6], // sábado
    drawTime: "22:30",
    sortOrder: 21,
    aliases: ["loteria del quindio", "loteria quindio"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-de-la-cruz-roja",
    name: "Lotería de la Cruz Roja",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Nacional",
    drawDays: [3], // miércoles
    drawTime: "22:30",
    sortOrder: 22,
    aliases: ["loteria de la cruz roja", "loteria cruz roja", "cruz roja"],
    sources: loteriaSources(),
  },
  {
    slug: "loteria-del-valle",
    name: "Lotería del Valle",
    category: GameCategory.LOTERIA_TRADICIONAL,
    region: "Valle del Cauca",
    drawDays: [3], // miércoles
    drawTime: "22:30",
    sortOrder: 23,
    aliases: ["loteria del valle", "loteria valle", "loteria del valle del cauca"],
    sources: loteriaSources(),
  },

  // ------------------------- CHANCES -------------------------
  {
    slug: "sinuano-dia",
    name: "Sinuano Día",
    shortName: "Sinuano Día",
    category: GameCategory.CHANCE,
    region: "Nacional",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "13:00",
    sortOrder: 30,
    aliases: ["sinuano dia", "sinuano del dia", "chance sinuano dia"],
    sources: chanceSources(),
  },
  {
    slug: "sinuano-noche",
    name: "Sinuano Noche",
    shortName: "Sinuano Noche",
    category: GameCategory.CHANCE,
    region: "Nacional",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "22:30",
    sortOrder: 31,
    aliases: ["sinuano noche", "sinuano de la noche", "chance sinuano noche"],
    sources: chanceSources(),
  },
  {
    slug: "chontico-dia",
    name: "Chontico Día",
    category: GameCategory.CHANCE,
    region: "Valle del Cauca",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "13:00",
    sortOrder: 32,
    aliases: ["chontico dia", "chontico del dia"],
    sources: chanceSources(),
  },
  {
    slug: "chontico-noche",
    name: "Chontico Noche",
    category: GameCategory.CHANCE,
    region: "Valle del Cauca",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "22:30",
    sortOrder: 33,
    aliases: ["chontico noche", "chontico de la noche"],
    sources: chanceSources(),
  },
  {
    slug: "paisita-dia",
    name: "Paisita Día",
    category: GameCategory.CHANCE,
    region: "Antioquia",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "13:00",
    sortOrder: 34,
    aliases: ["paisita dia", "paisita del dia"],
    sources: chanceSources(),
  },
  {
    slug: "paisita-noche",
    name: "Paisita Noche",
    category: GameCategory.CHANCE,
    region: "Antioquia",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "22:30",
    sortOrder: 35,
    aliases: ["paisita noche", "paisita de la noche"],
    sources: chanceSources(),
  },
  {
    slug: "astro-sol",
    name: "Súper Astro Sol",
    shortName: "Astro Sol",
    category: GameCategory.CHANCE,
    region: "Nacional",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "13:00",
    sortOrder: 36,
    aliases: ["astro sol", "super astro sol", "astro del dia"],
    sources: chanceSources(),
  },
  {
    slug: "astro-luna",
    name: "Súper Astro Luna",
    shortName: "Astro Luna",
    category: GameCategory.CHANCE,
    region: "Nacional",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "22:30",
    sortOrder: 37,
    aliases: ["astro luna", "super astro luna", "astro de la noche"],
    sources: chanceSources(),
  },
  {
    slug: "cafeterito",
    name: "Cafeterito",
    category: GameCategory.CHANCE,
    region: "Eje Cafetero",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "13:00",
    sortOrder: 38,
    aliases: ["cafeterito", "el cafeterito"],
    sources: chanceSources(),
  },
  {
    slug: "culona",
    name: "Culona",
    category: GameCategory.CHANCE,
    region: "Nacional",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "13:00",
    sortOrder: 39,
    aliases: ["culona", "la culona"],
    sources: chanceSources(),
  },
  {
    slug: "antioquenita",
    name: "Antioqueñita",
    category: GameCategory.CHANCE,
    region: "Antioquia",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "13:00",
    sortOrder: 40,
    aliases: ["antioquenita", "la antioquenita"],
    sources: chanceSources(),
  },
  {
    slug: "caribena-dia",
    name: "Caribeña Día",
    category: GameCategory.CHANCE,
    region: "Costa Caribe",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "13:00",
    sortOrder: 41,
    aliases: ["caribena dia", "caribeña dia", "la caribeña dia"],
    sources: chanceSources(),
  },
  {
    slug: "caribena-noche",
    name: "Caribeña Noche",
    category: GameCategory.CHANCE,
    region: "Costa Caribe",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "22:30",
    sortOrder: 42,
    aliases: ["caribena noche", "caribeña noche", "la caribeña noche"],
    sources: chanceSources(),
  },
  {
    slug: "la-fantastica-dia",
    name: "La Fantástica Día",
    category: GameCategory.CHANCE,
    region: "Nacional",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "13:00",
    sortOrder: 43,
    aliases: ["la fantastica dia", "fantastica dia"],
    sources: chanceSources(),
  },
  {
    slug: "la-fantastica-noche",
    name: "La Fantástica Noche",
    category: GameCategory.CHANCE,
    region: "Nacional",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "22:30",
    sortOrder: 44,
    aliases: ["la fantastica noche", "fantastica noche"],
    sources: chanceSources(),
  },
  {
    slug: "motilon-tarde",
    name: "Motilón Tarde",
    category: GameCategory.CHANCE,
    region: "Norte de Santander",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "16:00",
    sortOrder: 45,
    aliases: ["motilon tarde", "el motilon tarde"],
    sources: chanceSources(),
  },
  {
    slug: "motilon-noche",
    name: "Motilón Noche",
    category: GameCategory.CHANCE,
    region: "Norte de Santander",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "22:00",
    sortOrder: 46,
    aliases: ["motilon noche", "el motilon noche"],
    sources: chanceSources(),
  },
  {
    slug: "pijao-de-oro",
    name: "Pijao de Oro",
    category: GameCategory.CHANCE,
    region: "Tolima",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "13:00",
    sortOrder: 47,
    aliases: ["pijao de oro", "el pijao de oro", "pijao dorado"],
    sources: chanceSources(),
  },
  {
    slug: "saman-de-la-suerte",
    name: "Samán de la Suerte",
    category: GameCategory.CHANCE,
    region: "Cesar",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "13:00",
    sortOrder: 48,
    aliases: ["saman de la suerte", "el saman de la suerte", "saman"],
    sources: chanceSources(),
  },
  {
    slug: "la-perla-dia",
    name: "La Perla Día",
    category: GameCategory.CHANCE,
    region: "Bolívar",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "13:00",
    sortOrder: 49,
    aliases: ["la perla dia", "perla dia"],
    sources: chanceSources(),
  },
  {
    slug: "la-perla-noche",
    name: "La Perla Noche",
    category: GameCategory.CHANCE,
    region: "Bolívar",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "22:00",
    sortOrder: 50,
    aliases: ["la perla noche", "perla noche"],
    sources: chanceSources(),
  },
  {
    slug: "dorado-mañana",
    name: "Dorado Mañana",
    category: GameCategory.CHANCE,
    region: "Nacional",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "11:00",
    sortOrder: 51,
    aliases: ["dorado mañana", "dorado de la mañana", "el dorado mañana"],
    sources: chanceSources(),
  },
  {
    slug: "dorado-tarde",
    name: "Dorado Tarde",
    category: GameCategory.CHANCE,
    region: "Nacional",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "16:00",
    sortOrder: 52,
    aliases: ["dorado tarde", "dorado de la tarde", "el dorado tarde"],
    sources: chanceSources(),
  },
  {
    slug: "dorado-noche",
    name: "Dorado Noche",
    category: GameCategory.CHANCE,
    region: "Nacional",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawTime: "22:00",
    sortOrder: 53,
    aliases: ["dorado noche", "dorado de la noche", "el dorado noche"],
    sources: chanceSources(),
  },
];

async function main() {
  console.log(`Sembrando ${games.length} juegos...`);

  for (const g of games) {
    const game = await prisma.game.upsert({
      where: { slug: g.slug },
      create: {
        slug: g.slug,
        name: g.name,
        shortName: g.shortName,
        category: g.category,
        region: g.region,
        drawDays: g.drawDays,
        drawTime: g.drawTime,
        sortOrder: g.sortOrder,
        aliases: g.aliases,
      },
      update: {
        name: g.name,
        shortName: g.shortName,
        category: g.category,
        region: g.region,
        drawDays: g.drawDays,
        drawTime: g.drawTime,
        sortOrder: g.sortOrder,
        aliases: g.aliases,
      },
    });

    for (const s of g.sources) {
      await prisma.gameSource.upsert({
        where: { gameId_sourceKey: { gameId: game.id, sourceKey: s.sourceKey } },
        create: {
          gameId: game.id,
          sourceKey: s.sourceKey,
          sourceUrl: s.sourceUrl,
          priority: s.priority,
        },
        update: {
          sourceUrl: s.sourceUrl,
          priority: s.priority,
        },
      });
    }
  }

  console.log("Seed completado.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
