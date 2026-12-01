// chulapa's copy button on code blocks: a button at the top end of every
// <pre> whose first child is <code>, inside the page's main content. A live
// region announces the result, and the icon shows it for two seconds.
const status = document.createElement("div");
status.className = "visually-hidden";
status.setAttribute("aria-live", "polite");
document.body.append(status);

const icons = { ready: "bi-copy", done: "bi-check2", failed: "bi-x-lg" };

function setIcon(icon, name) {
  icon.classList.remove(...Object.values(icons));
  icon.classList.add(icons[name]);
}

for (const pre of document.querySelectorAll("main pre")) {
  const code = pre.querySelector(":scope > code");
  if (!code || pre.querySelector(":scope > .chulapa-copy-code")) continue;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "chulapa-copy-code";
  button.setAttribute("aria-label", "Copy code to clipboard");
  const icon = document.createElement("i");
  icon.className = `bi ${icons.ready}`;
  icon.setAttribute("aria-hidden", "true");
  button.append(icon);
  pre.classList.add("chulapa-copy-pre");
  pre.prepend(button);

  let reset;
  button.addEventListener("click", async () => {
    // Rouge's line numbers sit in their own cells; copy only the code.
    const source = code.querySelector(".rouge-code, td.code") ?? code;
    let result = "done";
    try {
      await navigator.clipboard.writeText(source.textContent);
    } catch {
      result = "failed";
    }
    setIcon(icon, result);
    status.textContent = result === "done" ? "Code copied to clipboard" : "Unable to copy code";
    clearTimeout(reset);
    reset = setTimeout(() => {
      setIcon(icon, "ready");
      status.textContent = "";
    }, 2000);
  });
}
