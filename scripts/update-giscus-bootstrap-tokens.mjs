import { readFile, writeFile } from "node:fs/promises";

const bootstrapInclude = new URL("../_includes/snippets/bootstrap-cdn.html", import.meta.url);
const target = new URL("../_includes/css/giscus-bootstrap-tokens.css", import.meta.url);
const pin = await readFile(bootstrapInclude, "utf8");
const distribution = pin.match(/assign bootstrap_dist\s*=\s*'([^']+)'/)?.[1];
if (!distribution) throw new Error("Missing Bootstrap distribution URL");

const source = `${distribution}/css/bootstrap.css`;
const response = await fetch(source);
if (!response.ok) throw new Error(`Bootstrap CSS returned HTTP ${response.status}`);
const css = await response.text();
const license = css.match(/\/\*![\s\S]*?\*\//)?.[0];
if (!license) throw new Error("Missing Bootstrap license header");

const rootTokens = new Map();
for (const [, block] of css.matchAll(/^:root,\s*:host\s*\{([^{}]*)\}/gm)) {
  for (const [, name, value] of block.matchAll(/^\s*(--bs-[\w-]+):\s*([^;]+);/gm)) {
    rootTokens.set(name, value.trim());
  }
}

// The Auto Themer reads these primitives when deriving surfaces and palettes.
// The semantic roles give a site without a skin Bootstrap's own colors, which
// follow the iframe's color-scheme through light-dark().
const required = [
  "primary-base", "white",
  "gray-025", "gray-050", "gray-100", "gray-200", "gray-700",
  "gray-800", "gray-900", "gray-950", "gray-975",
  "cyan-500", "green-500", "red-500", "yellow-500",
  "bg-body", "bg-1", "bg-2", "fg-body", "fg-2",
  "border-color", "border-subtle", "link-color", "link-hover-color",
  "primary-fg", "primary-fg-emphasis", "primary-bg", "primary-bg-subtle",
  "primary-border", "primary-contrast", "accent-base", "accent-fg-emphasis",
];
const selected = new Set(required.map((name) => `--bs-${name}`));
const declarations = [];
for (const name of selected) {
  const value = rootTokens.get(name);
  if (!value) throw new Error(`Missing Bootstrap token: ${name}`);
  declarations.push(`  ${name}: ${value};`);
  for (const [, dependency] of value.matchAll(/var\(\s*(--bs-[\w-]+)/g)) {
    selected.add(dependency);
  }
}

await writeFile(target, [
  license,
  `/* Generated from ${source} by scripts/update-giscus-bootstrap-tokens.mjs. */`,
  "main {",
  ...declarations,
  "}",
  "",
].join("\n"));
