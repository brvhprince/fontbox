/**
 * Runs once when the server boots. With AUTO_MIGRATE=true (the Docker default)
 * pending database migrations are applied before the app starts serving.
 *
 * Next compiles this file for the edge runtime too, so Node-only code must sit
 * behind the NEXT_RUNTIME check, which the bundler strips from the edge build.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.AUTO_MIGRATE === "true") {
    const { runMigrations } = await import("./lib/migrate");
    await runMigrations();
  }
}
