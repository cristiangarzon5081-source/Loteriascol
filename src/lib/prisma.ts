import { PrismaClient } from "@prisma/client";

/**
 * Cliente Prisma singleton, reutilizado entre invocaciones en desarrollo
 * (hot-reload) y en funciones serverless de Vercel dentro del mismo
 * proceso "warm".
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
