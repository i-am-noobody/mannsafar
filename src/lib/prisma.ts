import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
  prismaConnectionString?: string;
};

let prismaClient: PrismaClient | undefined;
let prismaConnectionString: string | undefined;

export function getPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required to access the website database.");
  }

  const existingClient =
    process.env.NODE_ENV === "production"
      ? prismaClient
      : globalForPrisma.prisma;
  const existingConnectionString =
    process.env.NODE_ENV === "production"
      ? prismaConnectionString
      : globalForPrisma.prismaConnectionString;

  if (existingClient) {
    if (existingConnectionString !== connectionString) {
      throw new Error(
        "DATABASE_URL changed while Prisma was running. Restart the application.",
      );
    }
    return existingClient;
  }

  const client = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  if (process.env.NODE_ENV === "production") {
    prismaClient = client;
    prismaConnectionString = connectionString;
  } else {
    globalForPrisma.prisma = client;
    globalForPrisma.prismaConnectionString = connectionString;
  }

  return client;
}
