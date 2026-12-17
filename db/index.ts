import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";
import { SqlDatabase } from "./sql-client";

let client: Client | undefined;

export function isDatabaseConfigured(): boolean {
  return !!(process.env.TURSO_DATABASE_URL &&
    (process.env.TURSO_AUTH_TOKEN || process.env.TURSO_DATABASE_URL.startsWith("file:")));
}

function getClient(): Client {
  if (!isDatabaseConfigured()) throw new Error("Database is not configured.");
  const url = process.env.TURSO_DATABASE_URL!;
  if (process.env.VERCEL && !/^(libsql|https):\/\//.test(url)) {
    throw new Error("Vercel requires a persistent remote database.");
  }
  client ??= createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  return client;
}

export function getDb() {
  return drizzle(getClient(), { schema });
}

export function getSqlDatabase(): SqlDatabase {
  return new SqlDatabase(getClient());
}
