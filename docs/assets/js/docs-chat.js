// The documentation assistant's panel. The Bootstrap drawer in
// _includes/custom/custom_bottomscripts.html handles focus and closing.
const panel = document.getElementById("chulapa-chat");
const part = name => panel.querySelector(`[data-chat="${name}"]`);
const [examples, log, status, form, clear, copied] = ["examples", "log", "status", "form", "clear", "copied"].map(part);
const field = form.querySelector("textarea");
const submit = form.querySelector("[type=submit]");
// Beside the article, the page stays readable and scrolls while the panel is
// open. On smaller screens the panel covers the page, so it stays modal.
if (matchMedia("(width >= 1024px)").matches) Object.assign(panel.dataset, { bsBackdrop: "false", bsScroll: "true" });
const STORE = "chulapa2-docs-chat";
const FAILURES = {
  "rate-limit": "Too many questions in a minute. Wait a little and ask again.",
  invalid: "The question could not be sent. Clear the conversation and try again.",
  "too-long": "The conversation is too long. Clear it and ask again.",
};

let turns = [];
try { turns = JSON.parse(sessionStorage.getItem(STORE)) ?? []; } catch { /* Storage may be blocked. */ }
const save = () => {
  try { sessionStorage.setItem(STORE, JSON.stringify(turns)); } catch { /* The chat works without it. */ }
};

// The Markdown libraries load with the first answer.
let libraries;
const loadLibraries = () => libraries ??= Promise.all([
  import("https://cdn.jsdelivr.net/npm/marked@18.1.0/+esm"),
  import("https://cdn.jsdelivr.net/npm/dompurify@3.5.0/+esm"),
]).then(([{ marked }, { default: purify }]) => ({ marked, purify }), error => {
  libraries = undefined;
  throw error;
});

// The theme names take the project's typeface, except in code and in names such
// as chulapa-skin or dieghernan/chulapa2.
const NAME = /(?<![\w./@-])chulapa2?(?![\w/-]|\.\w)/gi;
function styleNames(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) if (!walker.currentNode.parentElement?.closest("code, pre")) texts.push(walker.currentNode);
  for (const text of texts) {
    for (const match of [...text.data.matchAll(NAME)].reverse()) {
      const name = text.splitText(match.index);
      name.splitText(match[0].length);
      const span = document.createElement("span");
      span.className = "chulapa";
      span.textContent = match[0].toLowerCase();
      name.replaceWith(span);
    }
  }
}

// The theme's own copy script only reads the page's blocks when it loads.
function addCopyButton(pre) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "chulapa-copy-code";
  button.setAttribute("aria-label", "Copy code to clipboard");
  const icon = document.createElement("i");
  icon.className = "bi bi-copy";
  icon.setAttribute("aria-hidden", "true");
  button.append(icon);
  pre.classList.add("chulapa-copy-pre");
  pre.prepend(button);
}

function render(element, turn, { marked, purify }) {
  const content = purify.sanitize(marked.parse(turn.content), {
    ALLOWED_TAGS: ["p", "br", "strong", "em", "ul", "ol", "li", "pre", "code", "blockquote", "a", "table", "thead", "tbody", "tr", "th", "td"],
    ALLOWED_ATTR: ["href", "start"],
    RETURN_DOM_FRAGMENT: true,
  });
  // Only the pages that the search returned become links. An invented address
  // stays as plain text.
  for (const link of content.querySelectorAll("a")) {
    if (!turn.sources.includes(link.href.split("#")[0])) link.replaceWith(...link.childNodes);
  }
  styleNames(content);
  for (const code of content.querySelectorAll("pre > code")) {
    code.tabIndex = 0;
    addCopyButton(code.parentElement);
  }
  element.replaceChildren(content);
}

function addSources(element, { sources }) {
  if (!sources.length) return;
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = `Pages consulted (${sources.length})`;
  const list = document.createElement("ul");
  for (const url of sources) {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = url.split("/").pop().replaceAll("-", " ");
    list.append(document.createElement("li"));
    list.lastChild.append(link);
  }
  styleNames(list);
  details.className = "small mt-2";
  details.append(summary, list);
  element.append(details);
}

function addMessage({ role, content }) {
  const element = document.createElement("div");
  if (role === "user") {
    element.className = "align-self-end theme-accent theme-subtle rounded-3 px-3 py-2";
    element.textContent = content;
  }
  log.append(element);
  examples.hidden = true;
  examples.classList.replace("d-flex", "d-none");
  clear.hidden = false;
  return element;
}

async function* readEvents(body) {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let pending = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    const events = (pending + value).split("\n\n");
    pending = events.pop();
    for (const item of events) {
      const [, name, data] = /^event: (.+)\ndata: (.+)$/.exec(item) ?? [];
      if (name) yield { name, data: JSON.parse(data) };
    }
  }
}

let request;
async function ask(question) {
  if (request) return;
  request = new AbortController();
  const current = request;
  const timeout = setTimeout(() => current.abort(), 60_000);
  const previous = turns;
  const shown = [addMessage({ role: "user", content: question })];
  submit.disabled = true;
  field.value = "";
  status.textContent = "Searching the documentation…";
  status.scrollIntoView({ block: "nearest" });
  try {
    const messages = [...previous.slice(-6), { role: "user", content: question }];
    const [tools, response] = await Promise.all([loadLibraries(), fetch(panel.dataset.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: messages.map(({ role, content }) => ({ role, content: content.slice(0, 6000) })) }),
      signal: current.signal,
    })]);
    if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error);

    const answer = { role: "assistant", content: "", sources: [] };
    let element;
    let finished = false;
    log.setAttribute("aria-busy", "true"); // Announce the answer once, complete.
    for await (const { name, data } of readEvents(response.body)) {
      if (name === "sources") answer.sources = data;
      if (name === "error") throw new Error(data);
      if (name === "text") {
        const first = !element;
        if (first) shown.push(element = addMessage(answer));
        answer.content += data;
        render(element, answer, tools);
        status.textContent = "";
        // Start reading at the question. The rest arrives below, without moving the page.
        if (first) shown[0].scrollIntoView({ block: "start" });
      }
      if (name === "done") {
        finished = true;
        if (data.truncated) status.textContent = "The answer was cut short. Ask about one part of it.";
      }
    }
    if (!finished) throw new Error("incomplete");
    addSources(element, answer);
    turns = [...previous, { role: "user", content: question }, answer].slice(-20);
    save();
  } catch (error) {
    // The question returns to the field, so nothing has to be typed again.
    for (const element of shown) element.remove();
    if (panel.contains(field) && !field.value) field.value = question;
    status.textContent = FAILURES[error.message] ?? "The assistant is not available now. Try again later or search the site.";
  } finally {
    clearTimeout(timeout);
    log.removeAttribute("aria-busy");
    submit.disabled = false;
    request = undefined;
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const question = field.value.trim();
  if (question) ask(question);
});
field.addEventListener("keydown", event => {
  if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  form.requestSubmit();
});
examples.addEventListener("click", ({ target }) => {
  if (target.matches("button")) ask(target.textContent.trim());
});
log.addEventListener("click", async ({ target }) => {
  const button = target.closest(".chulapa-copy-code");
  if (!button) return;
  let done = true;
  try { await navigator.clipboard.writeText(button.parentElement.querySelector("code").textContent); } catch { done = false; }
  const icon = button.firstElementChild;
  icon.className = `bi ${done ? "bi-check-lg" : "bi-x-lg"}`;
  copied.textContent = done ? "Code copied to clipboard" : "Unable to copy code";
  setTimeout(() => {
    icon.className = "bi bi-copy";
    copied.textContent = "";
  }, 2000);
});
clear.addEventListener("click", () => {
  if (request) return;
  turns = [];
  save();
  log.replaceChildren();
  status.textContent = "";
  examples.hidden = false;
  examples.classList.replace("d-none", "d-flex");
  clear.hidden = true;
  field.focus();
});

if (turns.length) {
  loadLibraries().then(tools => {
    for (const turn of turns) {
      const element = addMessage(turn);
      if (turn.role === "assistant") {
        render(element, turn, tools);
        addSources(element, turn);
      }
    }
  }, () => { turns = []; });
}
document.querySelector(".chulapa-chat-open").hidden = false;
