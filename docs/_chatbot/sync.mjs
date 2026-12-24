// Uploads the documentation to Cloudflare AI Search.
//   node docs/_chatbot/sync.mjs [llms-full.txt or its URL] [--dry-run]
import { readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { SITE, splitDocs } from "./corpus.mjs";

const INSTANCE = "chulapa2-docs";
const MANAGED = /^[a-z0-9-]+\.[0-9a-f]{12}\.md$/;
// Fewer pages than this means a broken build, not a smaller documentation.
const MINIMUM_PAGES = 15;

export function planSync(docs, items) {
  if (docs.length < MINIMUM_PAGES) throw new Error(`Found only ${docs.length} pages; refusing to sync.`);
  const wanted = new Set(docs.map(doc => doc.key));
  // A page that Cloudflare could not index counts as missing.
  const present = new Set(items.filter(item => item.status !== "error").map(item => item.key));
  return {
    retry: items.filter(item => item.status === "error" && wanted.has(item.key)),
    upload: docs.filter(doc => !present.has(doc.key)),
    // Only files that this script names. Anything else stays.
    remove: items.filter(item => MANAGED.test(item.key) && !wanted.has(item.key)),
  };
}

export function createClient({ account, token, request = fetch }) {
  const base = `https://api.cloudflare.com/client/v4/accounts/${account}/ai-search/namespaces/default/instances/${INSTANCE}/items`;
  const call = async (path = "", options = {}) => {
    const response = await request(base + path, {
      ...options,
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(60_000),
    });
    // The body may echo account details, so only the status is reported.
    if (!response.ok) throw new Error(`Cloudflare answered ${response.status} to ${options.method ?? "GET"} items`);
    return response.json();
  };
  return {
    async list() {
      const items = [];
      for (let page = 1; ; page++) {
        const { result, result_info: info } = await call(`?source=builtin&page=${page}&per_page=50`);
        if (!Array.isArray(result) || !Number.isInteger(info?.total_count)) throw new Error("Unexpected item list; refusing to sync.");
        items.push(...result);
        if (items.length >= info.total_count) return items;
        if (!result.length) throw new Error("Incomplete item list; refusing to sync.");
      }
    },
    upload(doc) {
      const body = new FormData();
      body.append("file", new Blob([doc.content], { type: "text/markdown" }), doc.key);
      return call("", { method: "POST", body });
    },
    remove: item => call(`/${encodeURIComponent(item.id)}`, { method: "DELETE" }),
  };
}

export async function sync(docs, client, { pause = 2000, attempts = 60, log = console.log } = {}) {
  const items = await client.list();
  const { retry, upload, remove } = planSync(docs, items);
  log(`${upload.length} to upload, ${remove.length} to remove, ${docs.length - upload.length} unchanged.`);
  for (const item of retry) await client.remove(item);
  for (const doc of upload) {
    await client.upload(doc);
    log(`Uploaded ${doc.key}`);
  }
  // The old copies stay until every new one answers, also those that an
  // interrupted run left unfinished, so no page goes missing.
  const ready = new Set(items.filter(item => item.status === "completed").map(item => item.key));
  const pending = new Set(docs.map(doc => doc.key).filter(key => !ready.has(key)));
  for (let attempt = 0; pending.size && attempt < attempts; attempt++) {
    await sleep(pause);
    for (const item of await client.list()) {
      if (item.status === "error" && pending.has(item.key)) throw new Error(`Could not index ${item.key}`);
      if (item.status === "completed") pending.delete(item.key);
    }
  }
  if (pending.size) throw new Error(`Still indexing ${[...pending].join(", ")}; old copies kept.`);
  for (const item of remove) {
    await client.remove(item);
    log(`Removed ${item.key}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = process.argv.slice(2);
  const source = args.find(arg => !arg.startsWith("--")) ?? `${SITE}llms-full.txt`;
  const text = /^https:/.test(source)
    ? await fetch(source).then(response => {
      if (!response.ok) throw new Error(`${source} answered ${response.status}`);
      return response.text();
    })
    : await readFile(source, "utf8");
  const docs = splitDocs(text);
  if (args.includes("--dry-run")) {
    planSync(docs, []);
    for (const doc of docs) console.log(`${doc.section.padEnd(16)} ${String(Buffer.byteLength(doc.content)).padStart(6)}  ${doc.key}`);
    console.log(`${docs.length} pages. Nothing was uploaded.`);
  } else {
    const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token } = process.env;
    if (!account || !token) throw new Error("Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.");
    await sync(docs, createClient({ account, token }));
  }
}
