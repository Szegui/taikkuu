import { getDatabase } from "@netlify/database";

type Db = ReturnType<typeof getDatabase>;

let cached: Db | null = null;

export function getDb(): Db {
  if (!cached) {
    cached = getDatabase();
  }
  return cached;
}
