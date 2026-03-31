import { PrismaClient } from "@prisma/client";

declare global {
  var __videoFeedPrisma: PrismaClient | undefined;
}

export const prisma =
  globalThis.__videoFeedPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__videoFeedPrisma = prisma;
}
