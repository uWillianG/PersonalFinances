import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { createClient } from "@libsql/client";
import { SqlDatabase } from "../db/sql-client.ts";

test("libSQL preserva parâmetros, RETURNING, metadados e rollback de lotes", async () => {
  const client = createClient({ url: ":memory:" });
  const db = new SqlDatabase(client);
  try {
    await client.execute("CREATE TABLE entries (id TEXT PRIMARY KEY, amount INTEGER NOT NULL CHECK (amount >= 0))");
    const inserted = await db.prepare("INSERT INTO entries VALUES (?, ?) RETURNING id, amount AS total").bind("a", 123).first();
    assert.deepEqual(inserted, { id: "a", total: 123 });
    const batch = await db.batch([
      db.prepare("UPDATE entries SET amount = ? WHERE id = ?").bind(456, "a"),
      db.prepare("SELECT amount AS total FROM entries WHERE id = ?").bind("a"),
    ]);
    assert.equal(batch[0].meta.changes, 1);
    assert.deepEqual(batch[1].results, [{ total: 456 }]);
    await assert.rejects(db.batch([
      db.prepare("UPDATE entries SET amount = ? WHERE id = ?").bind(999, "a"),
      db.prepare("INSERT INTO entries VALUES (?, ?)").bind("bad", -1),
    ]));
    assert.deepEqual(await db.prepare("SELECT amount FROM entries WHERE id = ?").bind("a").first(), { amount: 456 });
    assert.equal(await db.prepare("SELECT id FROM entries WHERE id = ?").bind("' OR 1=1 --").first(), null);
    assert.deepEqual(await db.batch([]), []);
  } finally { client.close(); }
});

test("migrações existentes funcionam no libSQL com integridade referencial", async () => {
  const client = createClient({ url: ":memory:" });
  try {
    const directory = new URL("../drizzle/", import.meta.url);
    for (const file of readdirSync(directory).filter((name) => name.endsWith(".sql")).sort()) {
      await client.executeMultiple(readFileSync(new URL(file, directory), "utf8"));
    }
    const tables = await client.execute("SELECT name FROM sqlite_master WHERE type = 'table'");
    assert.ok(tables.rows.some((row) => row.name === "transactions"));
    assert.ok(tables.rows.some((row) => row.name === "savings_goals"));
    const foreignKeys = await client.execute("PRAGMA foreign_keys");
    assert.equal(foreignKeys.rows[0][0], 1);
    await assert.rejects(client.execute("INSERT INTO sources (id, owner_id, name, institution, type, initial_balance_cents, balance_date, has_opening_balance) VALUES ('orphan', 'missing-user', 'Teste', 'Teste', 'bank', 0, '2026-12-01', 0)"));
  } finally { client.close(); }
});
