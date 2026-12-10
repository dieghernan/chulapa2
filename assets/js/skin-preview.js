const select = document.getElementById("skin-palette");
const config = document.getElementById("skin-preview-config");
const name = document.getElementById("skin-palette-name");
const status = document.getElementById("skin-preview-status");
const siteStylesheet = document.getElementById("maincss");
const options = new Map(Array.from(select.options, option => [option.value, option]));

let activeSkin = "current";
let activeSheets = [siteStylesheet];
let pendingSheets = [];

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
  const urls = skin === "current" ? [siteStylesheet.href] : [select.dataset.previewBase];
  if (stylesheet) urls.push(stylesheet);
  const loading = urls.map(prepareStylesheet);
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
  config.hidden = !stylesheet;
  name.textContent = stylesheet ? skin : "";

  const url = new URL(window.location.href);
  if (skin === "current") url.searchParams.delete("skin");
  else url.searchParams.set("skin", skin);
  window.history.replaceState(window.history.state, "", url);
  document.dispatchEvent(new Event("chulapa:themechange"));
}

select.addEventListener("change", () => preview(select.value));

const requested = new URLSearchParams(window.location.search).get("skin");
if (options.has(requested)) {
  select.value = requested;
  preview(requested);
}
