// Build every test fixture site and serve them from _site_test, or from
// CHULAPA2_TEST_SITE, which the browser tests set to keep the preview intact.
// The port comes from CHULAPA2_TEST_PORT (default 4173). Jekyll writes it into
// absolute URLs, so parallel checkouts each need their own port.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const port = process.env.CHULAPA2_TEST_PORT || "4173";
const site = process.env.CHULAPA2_TEST_SITE || "_site_test";
const url = `http://127.0.0.1:${port}`;
const urlConfig = join(mkdtempSync(join(tmpdir(), "chulapa2-test-")), "url.yml");
writeFileSync(urlConfig, `url: "${url}"\n`);

// [extra config files, baseurl suffix, extra flags, Jekyll environment]
const builds = [
  [[], "", ["--drafts", "--unpublished"]],
  [["test/_author-github-fallback.yml"], "/test/author-github-fallback", ["--unpublished"]],
  [["test/_themed.yml"], "/test/themed", ["--unpublished"]],
  [["test/_primary.yml"], "/test/primary", []],
  [["test/_primary.yml", "test/_explicit-primary.yml"], "/test/explicit-primary", []],
  [["test/_primary.yml", "test/_dual.yml"], "/test/dual", ["--unpublished"]],
  [["test/_explicit-dark.yml"], "/test/explicit-dark", []],
  [["test/_legacy-vars.yml"], "/test/legacy-vars", []],
  [["test/_gitdev.yml"], "/test/gitdev", ["--unpublished"]],
  [["test/_gitdev-dual.yml"], "/test/gitdev-dual", []],
  [["test/_gitdev-alternate.yml"], "/test/gitdev-alternate", []],
  [["test/_tokens.yml"], "/test/tokens", ["--unpublished"]],
  [["test/_font-awesome.yml"], "/test/font-awesome", ["--unpublished"]],
  [["test/_font-awesome.yml", "test/_font-awesome-kit.yml"], "/test/font-awesome-kit", ["--unpublished"]],
  [["test/_navbar-overflow.yml"], "/test/navbar-overflow", ["--unpublished"]],
  [["test/_navbar-overflow.yml", "test/_search.yml", "test/_navbar-fab.yml"], "/test/navbar-fab", ["--unpublished"]],
  [["test/_navbar-overflow.yml", "test/_search.yml", "test/_navbar-dual.yml"], "/test/navbar-dual", ["--unpublished"]],
  [["test/_archive.yml"], "/test/archive-notes", ["--unpublished"]],
  [["test/_primary.yml", "test/_dual.yml", "test/_search.yml"], "/test/search-fuse", ["--unpublished"]],
  [["test/_search.yml", "test/_minisearch.yml"], "/test/search-minisearch", ["--unpublished"]],
  [["test/_search.yml", "test/_algolia.yml"], "/test/search-algolia", ["--unpublished"]],
  [["test/_analytics-ga4.yml"], "/test/analytics-ga4", ["--unpublished"], "development"],
  [["test/_analytics-goatcounter.yml"], "/test/analytics-goatcounter", ["--unpublished"], "production"],
];

const shell = process.platform === "win32";
const run = (args, env = process.env) => execFileSync("bundle", args, { stdio: "inherit", shell, env });

// Each build uses a different configuration, which clears Jekyll's disk cache
// anyway, so skip it.
for (const [configs, path, flags, environment] of builds) {
  const config = ["test/_config.yml", ...configs, urlConfig].join(",");
  const env = environment ? { ...process.env, JEKYLL_ENV: environment } : process.env;
  run(["exec", "jekyll", "build", "--config", config, ...flags, "--disable-disk-cache",
    "--baseurl", `/chulapa2${path}`, "--destination", `${site}${path}`], env);
}
run(["exec", "ruby", "scripts/build-skin-fixtures.rb"], { ...process.env, CHULAPA2_TEST_URL: url, CHULAPA2_TEST_SITE: site });
run(["exec", "ruby", "scripts/build-hook-fixtures.rb"], { ...process.env, CHULAPA2_TEST_URL: url, CHULAPA2_TEST_SITE: site });
run(["exec", "ruby", "scripts/build-comment-fixtures.rb"], { ...process.env, CHULAPA2_TEST_URL: url, CHULAPA2_TEST_SITE: site });
run(["exec", "ruby", "scripts/build-pagination-fixtures.rb"], { ...process.env, CHULAPA2_TEST_URL: url, CHULAPA2_TEST_SITE: site });
// Serving also reads a configuration; without it, Jekyll would load the
// root template and its remote-theme plugin.
run(["exec", "jekyll", "serve", "--config", "test/_config.yml", "--skip-initial-build", "--no-watch", "--host", "127.0.0.1",
  "--port", port, "--baseurl", "/chulapa2", "--destination", site]);
