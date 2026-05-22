import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

export * from "@prisma/client";

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const isAccelerate = process.env.DATABASE_URL?.startsWith("prisma://") || process.env.DATABASE_URL?.startsWith("prisma+postgres://");

const clientOptions: any = {
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
};

if (isAccelerate) {
  // @ts-ignore - handled if DATABASE_URL is an accelerate URL
  clientOptions.accelerateUrl = process.env.DATABASE_URL;
} else if (process.env.DATABASE_URL) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  clientOptions.adapter = adapter;
}

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient(clientOptions);

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

