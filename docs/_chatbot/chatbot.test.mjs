import assert from "node:assert/strict";
import { test } from "node:test";
import { SITE, cleanPage, splitDocs } from "./corpus.mjs";
import { createClient, planSync, sync } from "./sync.mjs";
import worker, { answerStream, mergePassages, pageUrl, searchQueries, validMessages, startAnswer } from "./worker.mjs";

const page = (slug, body = "Text") => `\n---\n\n# ${slug}\n\nSubtitle\n\nSection: Reference\nURL: ${SITE}docs/${slug}\n\n${body}\n`;
const library = count => splitDocs(`# Docs\n${Array.from({ length: count }, (_, index) => page(`page-${index}`)).join("")}`);
const key = "install.0123456789ab.md";

test("splits pages without breaking on front matter examples", () => {
  const docs = splitDocs(`# Docs\n${page("one", "```yaml\n---\ntitle: A\n---\n\n# Heading\n```")}${page("two")}`);
  assert.deepEqual(docs.map(doc => doc.slug), ["one", "two"]);
  assert.match(docs[0].content, /# Heading/);
  assert.equal(pageUrl(docs[0].key), `${SITE}docs/one`);
});

test("changes a page's key only when its content changes", () => {
  const [before] = splitDocs(page("one"));
  assert.equal(splitDocs(page("one").replaceAll("\n", "\r\n"))[0].key, before.key);
  assert.notEqual(splitDocs(page("one", "New"))[0].key, before.key);
});

test("plans uploads and removes only its own old copies", () => {
  const docs = library(15);
  const plan = planSync(docs, [{ key: docs[0].key }, { key }, { key: "manual.md" }]);
  assert.equal(plan.upload.length, 14);
  assert.deepEqual(plan.remove, [{ key }]);
  assert.throws(() => planSync(library(3), []), /refusing/);
});

test("removes old copies after the new ones are indexed", async () => {
  const docs = library(15);
  const steps = [];
  const items = [{ id: "old", key, status: "completed" }];
  const client = {
    list: async () => structuredClone(items),
    upload: async doc => { steps.push("upload"); items.push({ key: doc.key, status: "completed" }); },
    remove: async item => { steps.push(item.id); },
  };
  await sync(docs, client, { pause: 0, log() {} });
  assert.deepEqual(steps, [...Array(15).fill("upload"), "old"]);

  client.list = async () => [{ id: "old", key, status: "completed" }];
  steps.length = 0;
  await assert.rejects(sync(docs, client, { pause: 0, attempts: 2, log() {} }), /old copies kept/);
  assert.ok(!steps.includes("old"));
});

test("uploads again a page that failed and waits for unfinished ones", async () => {
  const docs = library(15);
  const old = { id: "old", key, status: "completed" };
  const steps = [];
  let items = [old, ...docs.map((doc, index) => ({ id: doc.key, key: doc.key, status: index ? "completed" : "error" }))];
  const client = {
    list: async () => structuredClone(items),
    upload: async doc => { steps.push(`upload ${doc.key}`); items.push({ id: "new", key: doc.key, status: "completed" }); },
    remove: async item => { steps.push(`remove ${item.id}`); items = items.filter(({ id }) => id !== item.id); },
  };
  await sync(docs, client, { pause: 0, log() {} });
  assert.deepEqual(steps, [`remove ${docs[0].key}`, `upload ${docs[0].key}`, "remove old"]);

  steps.length = 0;
  items = [old, ...docs.map((doc, index) => ({ id: doc.key, key: doc.key, status: index ? "completed" : "running" }))];
  await assert.rejects(sync(docs, client, { pause: 0, attempts: 2, log() {} }), /old copies kept/);
  assert.deepEqual(steps, []);
});

test("reads every page of the item list and hides server payloads", async () => {
  const request = async url => Response.json({
    result: [{ key: new URL(url).searchParams.get("page") }], result_info: { total_count: 2 },
  });
  assert.equal((await createClient({ account: "a", token: "t", request }).list()).length, 2);
  const broken = createClient({ account: "a", token: "t", request: async () => new Response("secret", { status: 500 }) });
  await assert.rejects(broken.list(), error => /500/.test(error.message) && !/secret/.test(error.message));
});

const user = content => ({ role: "user", content });
const assistant = content => ({ role: "assistant", content });

test("accepts alternating turns that end with a question", () => {
  assert.ok(validMessages([user("a")]));
  assert.ok(validMessages([user("a"), assistant("b"), user("c")]));
  for (const invalid of [[], "a", [assistant("a")], [user("a"), user("b")], [user(" ")], [user("a".repeat(1001))],
    [{ role: "system", content: "a" }], Array.from({ length: 9 }, (_, index) => (index % 2 ? assistant("a") : user("a")))]) {
    assert.ok(!validMessages(invalid));
  }
});

test("searches a follow-up alone and with the question before it", () => {
  assert.deepEqual(searchQueries([user("giscus")]), ["giscus"]);
  assert.deepEqual(searchQueries([user("giscus"), assistant("x"), user("on one page?")]), ["on one page?", "giscus\non one page?"]);
  const [a, b, c] = ["a", "b", "c"].map(url => ({ url, text: "" }));
  assert.deepEqual(mergePassages([[a, b], [a, c]]), [a, b, c]);
  assert.deepEqual(mergePassages([[a, b], [c]], 2), [a, c]);
  assert.deepEqual(mergePassages([[]]), []);
});

const streamOf = (...parts) => new Blob(parts).stream();
const chunk = (content, finish) => `data: ${JSON.stringify({ choices: [{ delta: { content }, finish_reason: finish }] })}\n\n`;

test("streams sources, text and the end, across split chunks", async () => {
  const bytes = new TextEncoder().encode(`${chunk("Sí, ")}${chunk("claro", "length")}data: [DONE]\n\n`);
  const split = new ReadableStream({
    start(controller) { for (const byte of bytes) controller.enqueue(Uint8Array.of(byte)); controller.close(); },
  });
  const text = await new Response(answerStream(split, ["u"])).text();
  assert.equal(text, 'event: sources\ndata: ["u"]\n\nevent: text\ndata: "Sí, "\n\nevent: text\ndata: "claro"\n\nevent: done\ndata: {"truncated":true}\n\n');
  assert.match(await new Response(answerStream(streamOf("data: [DONE]\n\n"), [])).text(), /event: error/);
});

function setup(overrides = {}) {
  const calls = {};
  return { calls, env: {
    RATE_LIMIT: { limit: async () => ({ success: true }) },
    DOCS: { search: async options => { calls.search = options; return { chunks: [
      { item: { key }, text: "Install it" }, { item: { key: "other.md" }, text: "Hidden" }] }; } },
    AI: { run: async (model, options) => { calls.ai = options; return streamOf(chunk("Hi")); } },
    ...overrides,
  } };
}
const post = (body, { origin = "https://dieghernan.github.io", ...options } = {}) => new Request("https://chat.test/chat", {
  method: "POST", headers: { Origin: origin }, body: typeof body === "string" ? body : JSON.stringify(body), ...options,
});

test("answers from the indexed pages only", async () => {
  const { env, calls } = setup();
  const response = await worker.fetch(post({ messages: [user("How do I install it?")] }), env);
  assert.equal(response.status, 200);
  assert.ok((await response.text()).includes(`sources\ndata: ["${SITE}docs/install"]`));
  assert.match(calls.ai.messages[0].content, /Install it/);
  assert.doesNotMatch(calls.ai.messages[0].content, /Hidden/);
});

test("rejects other origins, invalid bodies and too many questions", async () => {
  const valid = { messages: [user("a")] };
  const { env } = setup();
  assert.equal((await worker.fetch(post(valid, { origin: "https://example.com" }), env)).status, 403);
  assert.equal((await worker.fetch(post("{"), env)).status, 400);
  assert.equal((await worker.fetch(post("null"), env)).status, 400);
  assert.equal((await worker.fetch(post("a".repeat(40_000)), env)).status, 413);
  const limited = setup({ RATE_LIMIT: { limit: async () => ({ success: false }) } });
  assert.equal((await worker.fetch(post(valid), limited.env)).status, 429);
  assert.equal(limited.calls.search, undefined);
});

test("reports a failed search without logging the question", async context => {
  const log = context.mock.method(console, "error", () => {});
  const { env } = setup({ DOCS: { search: async () => { throw new Error("quota for my question"); } } });
  assert.equal((await worker.fetch(post({ messages: [user("my question")] }), env)).status, 503);
  assert.deepEqual(log.mock.calls[0].arguments, ['{"event":"chat-failed","step":"search"}']);
});

test("completes links and drops page widgets, but keeps code as written", () => {
  const url = `${SITE}docs/theming`;
  const code = "```html\n<div>\n\n[a](b)\n</div>\n```";
  const text = `See [\`icon\`](configuration#icons), [below](#here) and \`[a](b)\`.\n\n<div class="picker">\n  <p>x</p>\n</div>\n\n{% include x.html %}\n\n${code}\n\nEnd`;
  assert.equal(cleanPage(text, url), `See [\`icon\`](${SITE}docs/configuration#icons), [below](${url}#here) and \`[a](b)\`.\n\n${code}\n\nEnd`);
});

test("asks the second model when the first fails or stalls", async context => {
  for (const method of ["log", "warn"]) context.mock.method(console, method, () => {});
  const stalled = () => new ReadableStream({ pull: () => new Promise(() => {}) });
  for (const broken of [async () => { throw new Error("capacity"); }, async () => stalled()]) {
    const asked = [];
    const run = (model, options) => { asked.push(model); return asked.length === 1 ? broken() : streamOf(chunk("Hi")); };
    const text = await new Response(answerStream(await startAnswer({ run }, [user("a")], 20), [])).text();
    assert.match(text, /event: text\ndata: "Hi"/);
    assert.equal(new Set(asked).size, 2);
  }
  await assert.rejects(startAnswer({ run: async () => { throw new Error("capacity"); } }, [], 20));
});
