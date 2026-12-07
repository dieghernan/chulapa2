import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

const release = "30.1";
const vocabularyUrl = `https://raw.githubusercontent.com/schemaorg/schemaorg/main/data/releases/${release}/schemaorg-current-https.jsonld`;
const site = process.argv[2] ?? "docs/_site";
const response = await fetch(vocabularyUrl, { signal: AbortSignal.timeout(15000) });
if (!response.ok) throw new Error(`Could not load Schema.org ${release}: HTTP ${response.status}`);

const vocabulary = (await response.json())["@graph"];
const terms = new Map(vocabulary
  .filter((term) => term["@id"]?.startsWith("schema:"))
  .map((term) => [term["@id"].slice(7), term]));
const asArray = (value) => value === undefined ? [] : [value].flat();
const schemaName = (id) => id.replace(/^schema:|^https?:\/\/schema\.org\//, "");
const isClass = (name) => asArray(terms.get(name)?.["@type"]).includes("rdfs:Class");

function isSubclass(type, parent) {
  if (type === parent) return true;
  return asArray(terms.get(type)?.["rdfs:subClassOf"])
    .map((term) => schemaName(term["@id"]))
    .some((base) => isSubclass(base, parent));
}

function validate(node, path, errors) {
  if (Array.isArray(node)) {
    node.forEach((value, index) => validate(value, `${path}[${index}]`, errors));
    return;
  }
  if (!node || typeof node !== "object") return;
  const types = asArray(node["@type"]);
  for (const type of types) {
    if (typeof type !== "string" || !isClass(type)) errors.push(`${path}: unknown Schema.org type ${type}`);
  }
  for (const [property, value] of Object.entries(node)) {
    if (property === "@graph") {
      validate(value, `${path}.@graph`, errors);
      continue;
    }
    if (property.startsWith("@")) continue;
    const definition = terms.get(property);
    if (!asArray(definition?.["@type"]).includes("rdf:Property")) {
      errors.push(`${path}: unknown Schema.org property ${property}`);
    } else {
      const domains = asArray(definition["schema:domainIncludes"]).map((term) => schemaName(term["@id"]));
      if (types.length && domains.length && !types.some((type) => domains.some((domain) => isSubclass(type, domain)))) {
        errors.push(`${path}: ${property} is outside the Schema.org domain for ${types.join(", ")}`);
      }
    }
    validate(value, `${path}.${property}`, errors);
  }
}

const errors = [];
let blocks = 0;
const files = await readdir(site, { recursive: true, withFileTypes: true });
for (const entry of files.filter((file) => file.isFile() && file.name.endsWith(".html"))) {
  const filePath = join(entry.parentPath, entry.name);
  const file = relative(site, filePath);
  const html = await readFile(filePath, "utf8");
  for (const [, attributes, json] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi)) {
    if (!/\stype\s*=\s*["']application\/ld\+json["']/i.test(attributes)) continue;
    let data;
    try {
      data = JSON.parse(json);
    } catch (error) {
      errors.push(`${file}: ${error.message}`);
      continue;
    }
    if (!/^https?:\/\/schema\.org\/?$/.test(data?.["@context"])) continue;
    validate(data, file, errors);
    blocks++;
  }
}

if (blocks === 0) errors.push(`No Schema.org JSON-LD blocks found in ${site}`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Validated ${blocks} JSON-LD blocks against Schema.org ${release}.`);
}
