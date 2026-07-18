import type { GameCategory } from "@prisma/client";

export const CATEGORY_LABEL: Record<GameCategory, string> = {
  BALOTO: "Baloto",
  LOTERIA_TRADICIONAL: "Loterías",
  CHANCE: "Chances",
};

export const CATEGORY_DESCRIPTION: Record<GameCategory, string> = {
  BALOTO: "El Baloto, Baloto Revancha y MiLoto",
  LOTERIA_TRADICIONAL: "Todas las loterías departamentales de Colombia",
  CHANCE: "Todos los chances y apuestas permanentes del país",
};

export const CATEGORY_ORDER: GameCategory[] = [
  "BALOTO",
  "LOTERIA_TRADICIONAL",
  "CHANCE",
];
