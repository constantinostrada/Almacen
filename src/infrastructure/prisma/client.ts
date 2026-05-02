import { PrismaClient } from '@prisma/client';

/**
 * Infrastructure — Prisma Client Singleton
 *
 * Next.js hot-reloads modules during development, which would create many
 * PrismaClient instances and exhaust DB connections. Cache the client on the
 * global object in non-production environments to survive HMR.
 *
 * Import this ONLY from within the infrastructure layer.
 * Domain and application code must never reach for Prisma directly.
 */

declare global {
  // eslint-disable-next-line no-var
  var __almacenPrisma: PrismaClient | undefined;
}

export const prisma: PrismaClient =
  globalThis.__almacenPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.__almacenPrisma = prisma;
}
