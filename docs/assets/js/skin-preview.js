const select = document.getElementById("skin-palette");
const config = document.getElementById("skin-preview-config");
const name = document.getElementById("skin-palette-name");
const status = document.getElementById("skin-preview-status");
const pickerLinks = [...document.querySelectorAll("[data-skin-preview-link]")];
const previewPaths = new Set(pickerLinks.map(link => link.pathname));
const seriesLinks = [...document.querySelectorAll(".chulapa-series a[href]")]
  .filter(link => previewPaths.has(link.pathname));
const previewLinks = [...pickerLinks, ...seriesLinks];
const siteStylesheet = document.getElementById("maincss");
const options = new Map(Array.from(select.options, option => [option.value, option]));
const showDetails = select.hasAttribute("data-skin-details");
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
  const details = options.get(skin).dataset;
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

function prepareStylesheet(href, signal) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.media = "not all";
  link.href = href;
  const loaded = new Promise((resolve, reject) => {
    link.addEventListener("load", resolve, { once: true });
    link.addEventListener("error", reject, { once: true });
    signal?.addEventListener("abort", reject, { once: true });
  });
  activeSheets[0].before(link);
  return { link, loaded };
}

async function preview(skin, signal) {
  pendingSheets.forEach(sheet => sheet.remove());
  pendingSheets = [];
  status.textContent = "";
  if (skin === activeSkin) return;

  const { stylesheet } = options.get(skin).dataset;
  const urls = skin === "current" ? [siteStylesheet.href] : [select.dataset.previewBase];
  if (stylesheet) urls.push(stylesheet);
  const loading = urls.map(href => prepareStylesheet(href, signal));
  const nextSheets = loading.map(({ link }) => link);
  pendingSheets = nextSheets;

  try {
    await Promise.all(loading.map(({ loaded }) => loaded));
  } catch {
    if (pendingSheets !== nextSheets) return;
    nextSheets.forEach(sheet => sheet.remove());
    pendingSheets = [];
    select.value = activeSkin;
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

select.addEventListener("change", () => preview(select.value));

updateDetails(activeSkin);
const startup = window.skinPreviewStartup;
if (startup && !startup.signal.aborted && options.has(startup.skin)) {
  select.value = startup.skin;
  try {
    await preview(startup.skin, startup.signal);
  } finally {
    document.documentElement.removeAttribute("data-skin-preview-pending");
  }
}
