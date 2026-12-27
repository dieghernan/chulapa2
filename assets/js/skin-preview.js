const form = document.getElementById("skin-preview");
const inputs = [...form.querySelectorAll("input")];
const strip = document.getElementById("skin-strip");
const toggle = document.getElementById("skin-strip-toggle");
const pickerName = document.getElementById("skin-picker-name");
const pickerIcon = toggle.querySelector(".bi-palette");
const pickerImage = toggle.querySelector("img");
const config = document.getElementById("skin-preview-config");
const name = document.getElementById("skin-palette-name");
const status = document.getElementById("skin-preview-status");
const pickerLinks = [...document.querySelectorAll("[data-skin-preview-link]")];
const previewPaths = new Set(pickerLinks.map(link => link.pathname));
const seriesLinks = [...document.querySelectorAll(".chulapa-series a[href]")]
  .filter(link => previewPaths.has(link.pathname));
const previewLinks = [...pickerLinks, ...seriesLinks];
const siteStylesheet = document.getElementById("maincss");
const options = new Map(inputs.map(input => [input.value, input]));
const showDetails = form.hasAttribute("data-skin-details");
const title = showDetails && document.querySelector(".chulapa-header h1");
const subtitle = showDetails && document.querySelector(".chulapa-header .chulapa-subtitle");
const credit = document.getElementById("skin-preview-credit");
const author = document.getElementById("skin-preview-author");
const adaptation = document.getElementById("skin-preview-adaptation");
const adapter = document.getElementById("skin-preview-adapter");

let activeSkin = "current";
let activeSheets = [siteStylesheet];
let pendingSheets = [];

function updateDetails(skin) {
  const option = options.get(skin);
  const details = option.dataset;
  const image = option.parentElement.querySelector("img");
  pickerName.textContent = details.label;
  pickerIcon.hidden = Boolean(image);
  pickerImage.hidden = !image;
  if (image) pickerImage.src = image.src;
  config.hidden = !details.stylesheet;
  name.textContent = details.stylesheet ? skin : "";
  for (const link of previewLinks) {
    const url = new URL(link.href);
    url.searchParams.set("skin", skin);
    link.href = url.href;
  }
  if (!showDetails) return;

  title.textContent = details.title;
  title.classList.toggle("chulapa", skin === "chulapa");
  subtitle.textContent = details.subtitle;
  credit.hidden = !details.author;
  author.textContent = details.author ?? "";
  if (details.authorUrl) author.href = details.authorUrl;
  else author.removeAttribute("href");
  adaptation.hidden = !details.adapter;
  adapter.textContent = details.adapter ?? "";
  if (details.adapterUrl) adapter.href = details.adapterUrl;
  else adapter.removeAttribute("href");
}

// Centers the chosen skin in the strip without moving the page.
function showInStrip(behavior) {
  const item = form.querySelector(":checked").parentElement;
  const row = item.closest(".catalog-picker-row");
  row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2, behavior });
}

function choose(skin) {
  options.get(skin).checked = true;
  showInStrip("auto");
  return preview(skin);
}

function prepareStylesheet(href) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.media = "not all";
  link.href = href;
  const loaded = new Promise((resolve, reject) => {
    link.addEventListener("load", resolve, { once: true });
    link.addEventListener("error", reject, { once: true });
  });
  activeSheets[0].before(link);
  return { link, loaded };
}

async function preview(skin) {
  pendingSheets.forEach(sheet => sheet.remove());
  pendingSheets = [];
  status.textContent = "";
  if (skin === activeSkin) return;

  const { stylesheet } = options.get(skin).dataset;
  const urls = skin === "current" ? [siteStylesheet.href] : [form.dataset.previewBase];
  if (stylesheet) urls.push(stylesheet);
  const loading = urls.map(href => prepareStylesheet(href));
  const nextSheets = loading.map(({ link }) => link);
  pendingSheets = nextSheets;

  try {
    await Promise.all(loading.map(({ loaded }) => loaded));
  } catch {
    if (pendingSheets !== nextSheets) return;
    nextSheets.forEach(sheet => sheet.remove());
    pendingSheets = [];
    options.get(activeSkin).checked = true;
    showInStrip("auto");
    status.textContent = "This skin could not be loaded. The previous skin is still active.";
    return;
  }
  if (pendingSheets !== nextSheets) return;

  activeSheets.forEach(sheet => sheet.remove());
  nextSheets[0].id = "maincss";
  nextSheets.forEach(sheet => { sheet.media = "all"; });
  activeSheets = nextSheets;
  activeSkin = skin;
  pendingSheets = [];
  updateDetails(skin);

  const url = new URL(window.location.href);
  if (skin === "current") url.searchParams.delete("skin");
  else url.searchParams.set("skin", skin);
  window.history.replaceState(window.history.state, "", url);
  document.dispatchEvent(new Event("chulapa:themechange"));
}

form.addEventListener("change", ({ target }) => choose(target.value));
for (const button of document.querySelectorAll("[data-skin-step]")) {
  button.addEventListener("click", () => {
    const index = inputs.findIndex(input => input.checked) + Number(button.dataset.skinStep);
    choose(inputs.at(index % inputs.length).value);
  });
}
strip.addEventListener("show.bs.collapse", () => requestAnimationFrame(() => showInStrip("instant")));
// Safari does not focus a radio on click, so Escape is not limited to the picker.
document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || !strip.classList.contains("show") || document.querySelector("dialog[open]")) return;
  toggle.click();
  if (strip.contains(document.activeElement)) toggle.focus();
});

updateDetails(activeSkin);
// The page shows after three seconds at most, and a slower skin still applies.
const startup = window.skinPreviewStartup;
if (startup && options.has(startup.skin)) {
  try {
    await choose(startup.skin);
  } finally {
    document.documentElement.removeAttribute("data-skin-preview-pending");
  }
}
