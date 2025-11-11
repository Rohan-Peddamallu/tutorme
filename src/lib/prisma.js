import { PrismaClient } from "@prisma/client";

// Singleton pattern for PrismaClient to prevent connection pool exhaustion in serverless environments
// This ensures only one instance of PrismaClient is created across the entire application
const globalForPrisma = global;

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query"] : [],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

