import { PrismaClient } from '@prisma/client';

// Global prisma instance to prevent multiple instances in development
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Export Prisma types
export * from '@prisma/client';

// Export utility functions
export async function disconnect() {
  await prisma.$disconnect();
}

export async function connect() {
  await prisma.$connect();
}
