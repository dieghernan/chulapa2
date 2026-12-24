// The documentation assistant's panel. The Bootstrap drawer in
// _includes/custom/custom_bottomscripts.html handles focus and closing.
const panel = document.getElementById("chulapa-chat");
const part = name => panel.querySelector(`[data-chat="${name}"]`);
const [examples, log, status, spinner, failure, reason, retry, form, clear, copied] = ["examples", "log", "status", "spinner", "failure", "reason", "retry", "form", "clear", "copied"].map(part);
const field = form.querySelector("textarea");
const submit = form.querySelector("[type=submit]");
// Beside the article, the page stays readable and scrolls while the panel is
// open. On smaller screens the panel covers the page, so it stays modal.
if (matchMedia("(width >= 1024px)").matches) Object.assign(panel.dataset, { bsBackdrop: "false", bsScroll: "true" });
const STORE = "chulapa2-docs-chat";
const FAILURES = {
  "rate-limit": "Too many questions in a minute. Wait a little and ask again.",
  invalid: "The question could not be sent. Start a new chat and try again.",
  "too-long": "The conversation is too long. Start a new chat and ask again.",
};

let turns = [];
try { turns = JSON.parse(sessionStorage.getItem(STORE)) ?? []; } catch { /* Storage may be blocked. */ }
const save = () => {
  try { sessionStorage.setItem(STORE, JSON.stringify(turns)); } catch { /* The chat works without it. */ }
};

// The Markdown libraries and the titles of the pages load with the first answer.
// Without the titles, the sources show the names in their addresses.
let libraries;
const loadLibraries = () => libraries ??= Promise.all([
  import("https://cdn.jsdelivr.net/npm/marked@18.1.0/+esm"),
  import("https://cdn.jsdelivr.net/npm/dompurify@3.5.0/+esm"),
  fetch(new URL("docs-titles.json", import.meta.url)).then(response => response.json()).catch(() => ({})),
]).then(([{ marked }, { default: purify }, titles]) => ({ marked, purify, titles }), error => {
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
    ALLOWED_TAGS: ["h1", "h2", "h3", "h4", "h5", "h6", "p", "br", "strong", "em", "ul", "ol", "li", "pre", "code", "blockquote", "a", "table", "thead", "tbody", "tr", "th", "td"],
    ALLOWED_ATTR: ["href", "start"],
    RETURN_DOM_FRAGMENT: true,
  });
  // Only the pages that the search returned become links. An invented address
  // stays as plain text.
  for (const link of content.querySelectorAll("a")) {
    if (!turn.sources.includes(link.href.split("#")[0])) link.replaceWith(...link.childNodes);
  }
  // The panel's title is an h2, so the answer's headings go one level below.
  for (const heading of content.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
    const title = document.createElement("h3");
    title.className = "fs-md fw-semibold mt-3 mb-2";
    title.append(...heading.childNodes);
    heading.replaceWith(title);
  }
  for (const table of content.querySelectorAll("table")) {
    const scroller = document.createElement("div");
    scroller.className = "table-responsive";
    scroller.tabIndex = 0;
    table.className = "table table-sm";
    table.replaceWith(scroller);
    scroller.append(table);
  }
  styleNames(content);
  for (const code of content.querySelectorAll("pre > code")) {
    code.tabIndex = 0;
    addCopyButton(code.parentElement);
  }
  element.replaceChildren(content);
}

function addSources(element, { sources }, { titles }) {
  if (!sources.length) return;
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = `Pages consulted (${sources.length})`;
  const list = document.createElement("ul");
  for (const url of sources) {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = titles[url] ?? url.split("/").pop().replaceAll("-", " ");
    list.append(document.createElement("li"));
    list.lastChild.append(link);
  }
  styleNames(list);
  details.className = "small mt-2";
  details.append(summary, list);
  element.append(details);
}

// Adds a row with the author's avatar and returns its bubble, which keeps a
// square corner beside the avatar.
function addMessage({ role, content }) {
  const user = role === "user";
  const row = document.createElement("div");
  row.className = `d-flex align-items-end gap-2 ${user ? "align-self-end" : "align-self-start"}`;
  const avatar = document.createElement("span");
  avatar.className = `avatar avatar-xs flex-shrink-0 ${user ? "theme-secondary" : "theme-inverse"}`;
  avatar.setAttribute("aria-hidden", "true");
  const icon = document.createElement("i");
  icon.className = `bi ${user ? "bi-person-fill" : "bi-stars"}`;
  avatar.append(icon);
  const bubble = document.createElement("div");
  if (user) {
    bubble.className = "min-w-0 bg-inverse fg-contrast-inverse rounded-top-8 rounded-start-8 px-3 py-2";
    bubble.textContent = content;
    row.append(bubble, avatar);
  } else {
    bubble.className = "min-w-0 bg-1 rounded-top-8 rounded-end-8 p-3";
    row.append(avatar, bubble);
  }
  log.append(row);
  refresh();
  return bubble;
}

// The examples show while the conversation is empty. A new chat can start once
// there is a conversation and its last answer has finished.
function refresh() {
  examples.hidden = log.childElementCount > 0;
  clear.disabled = !examples.hidden || Boolean(request);
}

function showProgress(text = "", working = false) {
  status.textContent = text;
  spinner.hidden = !working;
}

function setWorking(working) {
  submit.setAttribute("aria-label", working ? "Stop" : "Send");
  submit.firstElementChild.className = `bi ${working ? "bi-stop-fill" : "bi-arrow-up"}`;
  if (working) failure.hidden = true;
  refresh();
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

// Shows the answer as it arrives and returns it complete.
async function receive(body, answer, tools, shown) {
  let element;
  let finished = false;
  for await (const { name, data } of readEvents(body)) {
    if (name === "error") throw new Error(data);
    if (name === "sources") answer.sources = data;
    if (name === "text") {
      const first = !element;
      if (first) shown.push(element = addMessage(answer));
      answer.content += data;
      render(element, answer, tools);
      showProgress();
      // Start reading at the question. The rest arrives below, without moving the page.
      if (first) shown[0].scrollIntoView({ block: "start" });
    }
    if (name === "done") {
      finished = true;
      if (data.truncated) showProgress("The answer was cut short. Ask about one part of it.");
    }
  }
  if (!finished) throw new Error("incomplete");
}

function fail(error, question, shown) {
  // The question returns to the field, so nothing has to be typed again.
  for (const bubble of shown) bubble.parentElement.remove();
  if (!field.value) field.value = question;
  showProgress();
  if (error === STOPPED) return;
  reason.textContent = FAILURES[error.message] ?? "The assistant is not available now. Try again later or search the site.";
  retry.hidden = ["invalid", "too-long"].includes(error.message);
  failure.hidden = false;
  failure.scrollIntoView({ block: "nearest" });
}

const STOPPED = new Error("stopped");
let request;
async function ask(question) {
  if (request) return;
  const current = request = new AbortController();
  const timeout = setTimeout(() => current.abort(), 60_000);
  const shown = [addMessage({ role: "user", content: question })];
  const answer = { role: "assistant", content: "", sources: [] };
  let tools;
  let response;
  const keep = () => {
    addSources(shown[1], answer, tools);
    turns = [...turns, { role: "user", content: question }, answer].slice(-20);
    save();
  };
  setWorking(true);
  field.value = "";
  showProgress("Searching the documentation…", true);
  spinner.scrollIntoView({ block: "nearest" });
  log.setAttribute("aria-busy", "true"); // Announce the answer once, complete.
  try {
    const messages = [...turns.slice(-6), { role: "user", content: question }];
    [tools, response] = await Promise.all([loadLibraries(), fetch(panel.dataset.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: messages.map(({ role, content }) => ({ role, content: content.slice(0, 6000) })) }),
      signal: current.signal,
    })]);
    if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error);
    await receive(response.body, answer, tools, shown);
    keep();
  } catch (error) {
    // Stopping keeps the part of the answer that has arrived.
    if (current.signal.reason === STOPPED && shown[1]) {
      keep();
      showProgress("Stopped.");
    } else fail(current.signal.reason ?? error, question, shown);
  } finally {
    clearTimeout(timeout);
    log.removeAttribute("aria-busy");
    request = undefined;
    setWorking(false);
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (request) {
    request.abort(STOPPED);
    return;
  }
  const question = field.value.trim();
  if (question) ask(question);
  else field.focus();
});
field.addEventListener("keydown", event => {
  if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  // While an answer arrives, only the button stops it.
  if (!request) form.requestSubmit();
});
retry.addEventListener("click", () => {
  field.focus();
  form.requestSubmit();
});
// With a mouse, start typing at once. On touch screens the keyboard would
// cover the examples.
panel.addEventListener("shown.bs.drawer", () => {
  if (matchMedia("(hover: hover)").matches) field.focus();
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
  failure.hidden = true;
  showProgress();
  refresh();
  field.focus();
});

if (turns.length) {
  loadLibraries().then(tools => {
    for (const turn of turns) {
      turn.sources ??= [];
      const element = addMessage(turn);
      if (turn.role === "assistant") {
        render(element, turn, tools);
        addSources(element, turn, tools);
      }
    }
  }, () => { turns = []; });
}
document.querySelector(".chulapa-chat-open").hidden = false;
