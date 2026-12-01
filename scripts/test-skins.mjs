// Runs the browser suite with every skin, as CI does. Extra arguments go to
// Playwright, for example: npm run test:skins -- test/browser/skins.spec.mjs
import { spawnSync } from "node:child_process";

const { status } = spawnSync("npx", ["playwright", "test", ...process.argv.slice(2)], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, CHULAPA2_ALL_SKINS: "1" },
});
process.exit(status ?? 1);
