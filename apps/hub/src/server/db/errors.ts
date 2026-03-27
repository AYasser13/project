import { Prisma } from "@prisma/client";

/**
 * Returns true when a Prisma error indicates the underlying table
 * does not exist (P2021) or the column/relation is missing (P2022).
 * Used to produce a safe 503 instead of crashing the route.
 */
export function isTableMissing(err: unknown): boolean {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    return err.code === "P2021" || err.code === "P2022";
  }
  if (err instanceof Prisma.PrismaClientInitializationError) {
    return true;
  }
  return false;
}

export const TABLE_MISSING_RESPONSE = {
  error: "Store database tables are not initialized. Run: pnpm -F @zmall/hub db:push",
} as const;
