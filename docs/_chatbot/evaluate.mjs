// Asks the evaluation questions and saves the answers for review.
//   node docs/_chatbot/evaluate.mjs https://NAME.workers.dev/chat [case ...]
// Each question spends AI Search and Workers AI allowance.
import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";

const [endpoint, ...ids] = process.argv.slice(2);
if (!endpoint) throw new Error("Pass the address of the Worker.");
const all = JSON.parse(await readFile(new URL("evaluation-cases.json", import.meta.url), "utf8"));
const wanted = new Set(ids);
for (const item of all) if (wanted.has(item.id) && item.after) wanted.add(item.after);
const cases = all.filter(item => !ids.length || wanted.has(item.id));
const answers = new Map();
let report = `# Assistant evaluation, ${new Date().toISOString()}\n`;

for (const [index, item] of cases.entries()) {
  if (index) await sleep(13_000); // Five questions a minute
  const before = answers.get(item.after);
  const messages = [
    ...(before ? [{ role: "user", content: before.question }, { role: "assistant", content: before.text }] : []),
    { role: "user", content: item.question },
  ];
  const start = Date.now();
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://dieghernan.github.io" },
    body: JSON.stringify({ messages }),
  });
  const body = await response.text();
  const events = [...body.matchAll(/^event: (.+)\ndata: (.+)$/gm)].map(([, name, data]) => ({ name, data: JSON.parse(data) }));
  const text = events.filter(event => event.name === "text").map(event => event.data).join("");
  const sources = events.find(event => event.name === "sources")?.data ?? [];
  if (text) answers.set(item.id, { question: item.question, text });
  const found = !item.page || sources.some(url => url.endsWith(`/docs/${item.page}`));
  console.log(`${item.id}: ${response.status}, ${Date.now() - start} ms, ${found ? "page found" : `MISSING ${item.page}`}`);
  report += `\n## ${item.id}\n\n- Question: ${item.question}\n- Check: ${item.check}\n- Retrieval: ${found ? "ok" : `missing ${item.page}`}\n- Sources: ${sources.join(", ")}\n- Verdict:\n\n${text || body}\n`;
}
await writeFile("chatbot-evaluation.md", report);
console.log("Review chatbot-evaluation.md. Finding the page does not make an answer correct.");
