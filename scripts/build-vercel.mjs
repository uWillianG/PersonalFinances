import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
function run(script, args = []) {
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: root, stdio: "inherit", env: process.env, windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// Production Secrets stay in Vercel. Fail the release before publication if
// configuration or the versioned database migrations are incomplete.
if (process.env.VERCEL_ENV === "production") {
  run("scripts/check-deploy.mjs");
  run("scripts/migrate-db.mjs");
}
run("scripts/prepare-assets.mjs");
run("node_modules/next/dist/bin/next", ["build", "--webpack"]);
