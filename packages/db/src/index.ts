import { PrismaClient } from "@prisma/client";

/**
 * Shared Prisma client instance used to access the application's database.
 *
 * @returns The Prisma client connected with the default configuration.
 */
export const prisma = new PrismaClient();
