import { defineConfig } from "@playwright/test";
import { createServer } from "node:net";

// Pick a free port once in the main process. Workers inherit the variable, and
// parallel checkouts no longer share the fixtures server on port 4173.
if (!process.env.CHULAPA2_TEST_PORT) {
  process.env.CHULAPA2_TEST_PORT = String(await new Promise((resolve, reject) => {
    const server = createServer().once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  }));
}

const baseURL = `http://127.0.0.1:${process.env.CHULAPA2_TEST_PORT}/chulapa2/`;

export default defineConfig({
  testDir: "test/browser",
  // Four or more Chromium instances starting together stalled page loads by
  // about 10 seconds on Windows, even with a static server and no external
  // requests; two showed no stalls. Override with --workers.
  workers: 2,
  // The suite runs in Chromium. .github/workflows/browsers.yml sets the others.
  use: { baseURL, browserName: process.env.CHULAPA2_TEST_BROWSER || "chromium" },
  webServer: {
    command: "npm run preview:test",
    // A folder of its own, so a running preview in _site_test keeps working.
    env: { CHULAPA2_TEST_SITE: "_site_playwright" },
    url: baseURL,
    // Every fixture site, skins included, builds before the tests start; with
    // over 40 skins a busy machine needs more than five minutes.
    timeout: 600_000,
  },
});
