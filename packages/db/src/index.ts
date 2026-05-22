import { PrismaClient } from "@prisma/client";

export * from "@prisma/client";

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const isAccelerate = process.env.DATABASE_URL?.startsWith("prisma://") || process.env.DATABASE_URL?.startsWith("prisma+postgres://");

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    // @ts-ignore - handled if DATABASE_URL is an accelerate URL
    ...(isAccelerate ? { accelerateUrl: process.env.DATABASE_URL } : {}),
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
