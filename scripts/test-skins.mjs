// Runs the browser suite with every skin, as CI does. Extra arguments go to
// Playwright, for example: npm run test:skins -- test/browser/skins.spec.mjs
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const { status } = spawnSync(
  process.execPath,
  [require.resolve("@playwright/test/cli"), "test", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env: { ...process.env, CHULAPA2_ALL_SKINS: "1" },
  }
);

process.exit(status ?? 1);