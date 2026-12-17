import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { encode } from "next-auth/jwt";

// Synthetic sessions are created only by this test process, never by an app route.
const directory = mkdtempSync(join(tmpdir(), "clara-access-"));
const port = process.env.CLARA_ACCESS_TEST_PORT || "5181";
const origin = `http://localhost:${port}`;
const secret = randomBytes(32).toString("base64url");
const env = {
  ...process.env, NODE_ENV: "production", VERCEL: "",
  AUTH_URL: origin, AUTH_SECRET: secret,
  AUTH_GOOGLE_ID: "synthetic-test-client", AUTH_GOOGLE_SECRET: "synthetic-test-secret",
  CLARA_OWNER_EMAIL: "owner@example.invalid", CLARA_GUEST_EMAIL: "guest@example.invalid",
  TURSO_DATABASE_URL: pathToFileURL(join(directory, "clara.db")).href,
  TURSO_AUTH_TOKEN: "",
};
const cwd = fileURLToPath(new URL("../", import.meta.url));
let server;
let output = "";
try {
  const migration = spawnSync(process.execPath, ["scripts/migrate-db.mjs"], { cwd, env, encoding: "utf8", windowsHide: true });
  assert.equal(migration.status, 0, "Synthetic database migrations must succeed.");
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--port", port], { cwd, env, stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
  server.stdout.on("data", (chunk) => { output += chunk; });
  server.stderr.on("data", (chunk) => { output += chunk; });
  const deadline = Date.now() + 60_000;
  let ready = false;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${origin}/login`, { signal: AbortSignal.timeout(2000) });
      if (response.status === 200) { ready = true; break; }
    } catch { /* Wait for the owned test server. */ }
    if (server.exitCode !== null) break;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  assert.ok(ready, `Production test server did not become ready. ${output.slice(-2000)}`);

  const cookie = async (email, sub, extra = {}, signingSecret = secret) => {
    const salt = "authjs.session-token";
    const token = await encode({ secret: signingSecret, salt, token: {
      sub, email, name: "Conta sintética", googleEmailVerified: true, ...extra,
    } });
    return `${salt}=${token}`;
  };
  const request = (path, options = {}) => fetch(`${origin}${path}`, {
    redirect: "manual", ...options, signal: AbortSignal.timeout(15_000),
  });
  const ownerCookie = await cookie("owner@example.invalid", "google:synthetic-owner");
  const guestCookie = await cookie("guest@example.invalid", "google:synthetic-guest");

  const home = await request("/");
  assert.equal(home.status, 307);
  assert.equal(new URL(home.headers.get("location"), origin).pathname, "/login");
  assert.equal((await request("/api/state")).status, 401);
  assert.equal((await request("/api/state", { headers: {
    "oai-authenticated-user-id": "google:synthetic-owner",
    "oai-authenticated-user-email": "owner@example.invalid",
  } })).status, 401);
  console.log("OK: visitantes e cabeçalhos forjados não acessam os dados.");

  for (const rejected of [
    await cookie("third@example.invalid", "google:third"),
    await cookie("owner@example.invalid", "google:synthetic-owner", { googleEmailVerified: false }),
    await cookie("owner@example.invalid", "google:synthetic-owner", {}, "another-secret-with-at-least-32-characters"),
    await cookie("owner@example.invalid", "untrusted-provider"),
  ]) {
    assert.equal((await request("/api/state", { headers: { Cookie: rejected } })).status, 401);
  }
  console.log("OK: terceira conta, sessão adulterada e identidade inválida são recusadas.");

  for (const authorized of [ownerCookie, guestCookie]) {
    assert.equal((await request("/api/state", { headers: { Cookie: authorized } })).status, 200);
  }
  const authenticatedHome = await request("/", { headers: { Cookie: ownerCookie } });
  assert.equal(authenticatedHome.status, 200);
  await authenticatedHome.text();
  const created = await request("/api/sources", { method: "POST", headers: {
    Cookie: ownerCookie, Origin: origin, "Content-Type": "application/json",
  }, body: JSON.stringify({ name: "Conta sintética privada", institution: "Teste", type: "bank", initialBalanceCents: 0, balanceDate: "2026-12-01", hasOpeningBalance: false }) });
  assert.equal(created.status, 201, "Authorized owner should be able to create a private source.");
  const ownerState = await (await request("/api/state", { headers: { Cookie: ownerCookie } })).json();
  const guestState = await (await request("/api/state", { headers: { Cookie: guestCookie } })).json();
  assert.equal(ownerState.sources.length, 1);
  assert.equal(guestState.sources.length, 0);
  console.log("OK: duas contas autorizadas entram e as fontes pessoais permanecem privadas.");

  const crossSite = await request("/api/sources", { method: "POST", headers: {
    Cookie: ownerCookie, Origin: "https://untrusted.example", "Content-Type": "application/json",
  }, body: "{}" });
  assert.equal(crossSite.status, 403);
  console.log("OK: mutações de outra origem são bloqueadas.");
  if (process.argv.includes("--pwa")) {
    const { testPwa } = await import("./test-pwa.mjs");
    await testPwa(origin, ownerCookie, guestCookie);
  }
} finally {
  if (server && server.exitCode === null) {
    server.kill();
    await new Promise((resolve) => {
      server.once("exit", resolve);
      setTimeout(resolve, 3000).unref();
    });
  }
  const cleanupPath = resolve(directory);
  assert.equal(dirname(cleanupPath), resolve(tmpdir()));
  assert.ok(basename(cleanupPath).startsWith("clara-access-"));
  rmSync(cleanupPath, { recursive: true, force: true });
}
