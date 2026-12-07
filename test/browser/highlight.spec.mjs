import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";
import { readContrasts } from "./contrast.mjs";

const light = {
  background: "rgb(246, 248, 250)",
  keyword: "rgb(207, 34, 46)",
};
const dark = {
  background: "rgb(13, 17, 23)",
  keyword: "rgb(255, 123, 114)",
};
const classic = {
  background: "rgb(248, 248, 248)",
  keyword: "rgb(0, 128, 0)",
};

function codeSample(page) {
  const block = page.locator("#surfaces .highlight pre");
  const keyword = block.locator(".k").filter({ hasText: /^def$/ });
  return { block, keyword };
}

async function expectPalette(sample, palette) {
  await expect(sample.block).toHaveCSS("background-color", palette.background);
  await expect(sample.keyword).toHaveCSS("color", palette.keyword);
}

async function expectReadableCode(sample) {
  const contrast = await sample.block.evaluate((block) => {
    function luminance(css) {
      const rgb = css.match(/\d+/g).slice(0, 3).map((value) => Number(value) / 255);
      const [red, green, blue] = rgb.map((value) =>
        value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
      );
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    }
    const background = luminance(getComputedStyle(block).backgroundColor);
    return [block, ...block.querySelectorAll(".k, .s2, .c1")].map((token) => {
      const foreground = luminance(getComputedStyle(token).color);
      return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
    });
  });
  expect(contrast.length).toBeGreaterThan(3);
  expect(Math.min(...contrast)).toBeGreaterThanOrEqual(4.5);
}

test("styles Kramdown code with the selected GitHub palette in each mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("test/gitdev/");
  const sample = codeSample(page);
  const themeMenu = colorMode(page);
  await expect(themeMenu.selected).toHaveAttribute("data-color-mode", "light");
  await expectPalette(sample, light);
  await expectReadableCode(sample);
  await themeMenu.choose("system");
  await expectPalette(sample, dark);
  await expectReadableCode(sample);
  await page.emulateMedia({ colorScheme: "light" });
  await expectPalette(sample, light);
  await themeMenu.choose("dark");
  await page.reload();
  await expectPalette(sample, dark);
  await page.goto("test/gitdev/test/markdown/");
  await expect(page.locator(".language-html.highlighter-rouge .highlight pre"))
    .toHaveCSS("background-color", dark.background);
});

test("inherits the primary highlighter when the dark setting is omitted", async ({ page }) => {
  await page.goto("test/gitdev-dual/");
  const stylesheet = await page.locator('link[href$="/assets/css/main.css"]').getAttribute("href");
  const response = await page.request.get(stylesheet);
  expect(await response.text()).toContain("/* Syntax highlighter: github (both modes). */");
  const sample = codeSample(page);
  await expectPalette(sample, light);
  await colorMode(page).choose("dark");
  await expectPalette(sample, light);
  await expect(sample.block).toHaveCSS("color", "rgb(36, 41, 47)");
});

test("switches between legacy palettes when the main skin is dark", async ({ page }) => {
  await page.goto("test/gitdev-alternate/");
  const stylesheet = await page.locator('link[href$="/assets/css/main.css"]').getAttribute("href");
  const response = await page.request.get(stylesheet);
  const css = await response.text();
  expect(css).toContain("/* Syntax highlighter: nord.darker (dark mode). */");
  expect(css).toContain("/* Syntax highlighter: magritte (light mode). */");
  const sample = codeSample(page);
  await expectPalette(sample, {
    background: "rgb(36, 41, 51)",
    keyword: "rgb(129, 161, 193)",
  });

  await colorMode(page).choose({ label: "Light theme" });
  await expectPalette(sample, {
    background: "rgb(243, 255, 255)",
    keyword: "rgb(25, 0, 58)",
  });
});

async function expectThemePalette(sample) {
  const { block } = sample;
  const palette = await block.evaluate((pre) => {
    const probe = document.createElement("span");
    pre.append(probe);
    function resolve(property, token) {
      probe.style.setProperty(property, `var(${token})`);
      return getComputedStyle(probe).getPropertyValue(property);
    }
    const colors = {
      background: resolve("background-color", "--bs-bg-1"),
      keyword: resolve("color", "--bs-primary-fg-emphasis"),
      string: resolve("color", "--bs-success-fg-emphasis"),
    };
    probe.remove();
    return colors;
  });
  await expectPalette(sample, palette);
  await expect(block.locator(".s2").first()).toHaveCSS("color", palette.string);
  return palette;
}

test("the theme highlighter inherits each Auto Themer mode's colors", async ({ page }) => {
  await page.goto("test/themed/");
  const sample = codeSample(page);
  const themeMenu = colorMode(page);
  const backgrounds = new Set();
  for (const mode of ["light", "dark"]) {
    await themeMenu.choose(mode);
    const palette = await expectThemePalette(sample);
    backgrounds.add(palette.background);

    const contrast = await readContrasts(sample.block.or(sample.block.locator(".k, .s2, .c1")));
    expect(contrast.length).toBeGreaterThan(3);
    expect(Math.min(...contrast.map(({ text }) => text))).toBeGreaterThanOrEqual(4.5);
  }
  expect(backgrounds.size).toBe(2);
});

test("the theme highlighter colors added and removed diff lines in each mode", async ({ page }) => {
  await page.goto("test/themed/");
  const { block } = codeSample(page);
  await block.evaluate((pre) => {
    for (const token of ["gd", "gi"]) {
      const span = document.createElement("span");
      span.className = token;
      span.textContent = token === "gd" ? "- removed" : "+ added";
      pre.append(span);
    }
  });
  const themeMenu = colorMode(page);
  for (const mode of ["light", "dark"]) {
    await themeMenu.choose(mode);
    const expected = await block.evaluate((pre) => {
      const probe = document.createElement("span");
      pre.append(probe);
      const resolve = (token) => {
        probe.style.color = `var(${token})`;
        return getComputedStyle(probe).color;
      };
      const colors = { gd: resolve("--bs-danger-fg-emphasis"), gi: resolve("--bs-success-fg-emphasis") };
      probe.remove();
      return colors;
    });
    for (const token of ["gd", "gi"]) {
      const line = block.locator(`.${token}`);
      await expect(line, `${mode} ${token}`).toHaveCSS("color", expected[token]);
      const [contrast] = await readContrasts(line);
      expect(contrast.text, `${mode} ${token}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test("uses the theme palette for unset or unknown highlighters", async ({ page }) => {
  for (const url of ["./", "test/primary/"]) {
    await page.goto(url);
    await expectThemePalette(codeSample(page));
    await expect(page.locator('link[href$="/assets/css/main.css"]')).toHaveCount(1);
  }
});

test("keeps the classic Chulapa palette available as default", async ({ page }) => {
  await page.goto("test/explicit-primary/");
  await expectPalette(codeSample(page), classic);
});
