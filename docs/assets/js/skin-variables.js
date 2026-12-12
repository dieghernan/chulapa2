const root = document.documentElement;
const explorer = document.getElementById("skin-variables");
const probe = explorer.querySelector("[data-skin-probe]");
const components = new Map(Array.from(explorer.querySelectorAll("[data-component-probe]"),
  element => [element.dataset.componentProbe, element]));
const mode = explorer.querySelector("[data-skin-mode]");
const values = explorer.querySelectorAll("[data-skin-value]");
const pairs = explorer.querySelectorAll("[data-disfora-pair]");
const canvas = document.createElement("canvas");
canvas.width = canvas.height = 1;
const pixel = canvas.getContext("2d", { colorSpace: "srgb", willReadFrequently: true });

function colorBytes(color) {
  pixel.clearRect(0, 0, 1, 1);
  pixel.fillStyle = color;
  pixel.fillRect(0, 0, 1, 1);
  return pixel.getImageData(0, 0, 1, 1).data;
}

function toHex(bytes) {
  const length = bytes[3] === 255 ? 3 : 4;
  return "#" + Array.from(bytes.slice(0, length), byte => byte.toString(16).padStart(2, "0")).join("");
}

function luminance(bytes) {
  const [red, green, blue] = Array.from(bytes.slice(0, 3), byte => {
    const channel = byte / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return red * 0.2126 + green * 0.7152 + blue * 0.0722;
}

function contrast(first, second) {
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function readValue(token, property) {
  const component = components.get(token);
  if (component) return getComputedStyle(component).getPropertyValue(property);

  // Resolve functions such as light-dark() on a real CSS property.
  probe.style.setProperty(property, `var(${token})`);
  const style = getComputedStyle(probe);
  const value = style.getPropertyValue(token).trim() ? style.getPropertyValue(property) : "";
  probe.style.removeProperty(property);
  return value;
}

function updateDisforaPair(pair) {
  const [background, foreground] = pair.querySelectorAll("[data-skin-value]");
  const ratio = pair.querySelector("[data-disfora-contrast]");
  ratio.textContent = "";
  if ([background, foreground].some(value => !/^#[\da-f]{6}$/.test(value.textContent))) return;
  const bg = luminance(colorBytes(background.textContent));
  let fg = luminance(colorBytes(foreground.textContent));
  if (contrast(bg, fg) < 4.5) {
    fg = contrast(bg, 0) > contrast(bg, 1) ? 0 : 1;
    foreground.textContent = fg === 0 ? "#000000" : "#ffffff";
  }
  ratio.textContent = `${contrast(bg, fg).toFixed(2)}:1`;
}

function refresh() {
  mode.textContent = root.dataset.bsTheme === "dark" ? "Dark" : "Light";
  const resolved = new Map();
  for (const output of values) {
    const { skinValue: token, cssProperty: property } = output.dataset;
    const key = `${token}:${property}`;
    if (!resolved.has(key)) resolved.set(key, readValue(token, property));

    const value = resolved.get(key);
    const isColor = property === "background-color";
    output.textContent = value && isColor ? toHex(colorBytes(value)) : value || "Unavailable";
    const swatch = output.parentElement.querySelector("[data-color-swatch]");
    if (swatch) swatch.style.backgroundColor = value;
  }

  for (const pair of pairs) updateDisforaPair(pair);

  for (const button of explorer.querySelectorAll("[data-copy-skin]")) {
    const value = button.querySelector("code").textContent;
    button.disabled = value === "Unavailable";
    button.dataset.chulapaCopy = button.disabled ? "" : value;
    button.setAttribute("aria-label", `Copy ${button.dataset.copySkin}: ${value}`);
  }
}

explorer.hidden = false;
refresh();
new MutationObserver(refresh).observe(root, { attributeFilter: ["data-bs-theme"] });
document.addEventListener("chulapa:themechange", () => {
  // Let the browser apply the newly enabled stylesheets before measuring.
  requestAnimationFrame(() => requestAnimationFrame(refresh));
});
