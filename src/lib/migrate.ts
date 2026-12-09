import path from "node:path";

import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

/** Apply any pending SQL migrations from ./drizzle */
export async function runMigrations() {
  const client = postgres(process.env.DATABASE_URL!, { max: 1 });
  try {
    await migrate(drizzle(client), { migrationsFolder: path.join(process.cwd(), "drizzle") });
    console.log("✓ Database migrations are up to date");
  } finally {
    await client.end();
  }
}
