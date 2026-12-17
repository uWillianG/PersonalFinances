import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";

const url = process.env.TURSO_DATABASE_URL;
if (!url || (!url.startsWith("file:") && !process.env.TURSO_AUTH_TOKEN)) {
  throw new Error("Configure TURSO_DATABASE_URL e TURSO_AUTH_TOKEN antes da migração.");
}
if (url.startsWith("file:")) mkdirSync("data", { recursive: true });
const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
try {
  await migrate(drizzle(client), {
    migrationsFolder: fileURLToPath(new URL("../drizzle/", import.meta.url)),
  });
  console.log("Migrações aplicadas com sucesso.");
} catch {
  console.error("Falha na migração. Confira a conexão e o histórico de migrações antes de tentar novamente.");
  process.exitCode = 1;
} finally {
  client.close();
}
