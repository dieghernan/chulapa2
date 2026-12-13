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

// One token of each group the theme highlighter colors, as Rouge writes them.
const themeTokens = {
  keyword: ["k", "def"],
  tag: ["nt", "nav"],
  klass: ["nc", "Market"],
  func: ["nf", "opening_hours"],
  string: ["s2", '"08:00"'],
  number: ["mi", "42"],
  error: ["err", "@"],
  comment: ["c1", "# Opens early"],
  text: ["n", "stall"],
};

// Add the sample tokens and return each one's color, weight and style, the
// text color and the block's background.
async function readThemeTokens(block) {
  return block.evaluate((pre, tokens) => {
    pre.querySelector("[data-theme-tokens]")?.remove();
    const line = document.createElement("span");
    line.dataset.themeTokens = "";
    for (const [name, [token, text]] of Object.entries(tokens)) {
      const span = document.createElement("span");
      span.className = token;
      span.dataset.group = name;
      span.textContent = ` ${text}`;
      line.append(span);
    }
    pre.append(line);
    const read = (element) => {
      const styles = getComputedStyle(element);
      return { color: styles.color, weight: styles.fontWeight, style: styles.fontStyle };
    };
    const probe = document.createElement("span");
    pre.append(probe);
    probe.style.backgroundColor = "var(--bs-bg-1)";
    const surface = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return {
      surface,
      background: getComputedStyle(pre).backgroundColor,
      groups: Object.fromEntries([...line.children].map((span) => [span.dataset.group, read(span)])),
    };
  }, themeTokens);
}

// The theme highlighter gives five groups their own color role, keeps names
// in the text color, bolds only keywords and uses no italics.
async function expectThemePalette(sample) {
  const { block } = sample;
  const { surface, background, groups } = await readThemeTokens(block);
  expect(background).toBe(surface);
  expect(groups.text.color).toBe(await block.evaluate((pre) => getComputedStyle(pre).color));
  // Only keywords are bolder than the block's own weight.
  const weight = await block.evaluate((pre) => getComputedStyle(pre).fontWeight);
  expect(Number(groups.keyword.weight)).toBeGreaterThan(Number(weight));
  for (const [name, token] of Object.entries(groups)) {
    expect(token.style, name).toBe("normal");
    if (name !== "keyword") expect(token.weight, name).toBe(weight);
  }
  expect(groups.tag.color).toBe(groups.keyword.color);
  const roles = ["keyword", "klass", "func", "string", "number", "error"].map((name) => groups[name].color);
  expect(new Set([...roles, groups.text.color, groups.comment.color]).size).toBe(8);
  const contrast = await readContrasts(block.locator("[data-theme-tokens] > span"));
  for (const [index, reading] of contrast.entries()) {
    expect(reading.text, Object.keys(themeTokens)[index]).toBeGreaterThanOrEqual(4.5);
  }
  return { background, groups };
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
  }
  expect(backgrounds.size).toBe(2);
});

test("the theme highlighter marks diff and marked lines across the block in each mode", async ({ page }) => {
  await page.goto("test/themed/");
  const { block } = codeSample(page);
  // Rouge keeps each line's break inside its span.
  await block.evaluate((pre) => {
    for (const [name, text] of [["gd", "- removed\n"], ["gi", "+ added\n"], ["hll", "marked\n"]]) {
      const span = document.createElement("span");
      span.className = name;
      span.textContent = text;
      pre.append(span);
    }
  });
  const themeMenu = colorMode(page);
  for (const mode of ["light", "dark"]) {
    await themeMenu.choose(mode);
    const surfaces = await block.evaluate((pre) => {
      const probe = document.createElement("span");
      pre.append(probe);
      const resolve = (token) => {
        probe.style.backgroundColor = `var(${token})`;
        return getComputedStyle(probe).backgroundColor;
      };
      const colors = {
        gd: resolve("--bs-danger-bg-subtle"),
        gi: resolve("--bs-success-bg-subtle"),
        hll: resolve("--bs-primary-bg-subtle"),
      };
      probe.remove();
      return colors;
    });
    for (const token of ["gd", "gi", "hll"]) {
      const line = block.locator(`.${token}`);
      await expect(line, `${mode} ${token}`).toHaveCSS("background-color", surfaces[token]);
      await expect(line, `${mode} ${token}`).toHaveCSS("display", "block");
      const [contrast] = await readContrasts(line);
      expect(contrast.text, `${mode} ${token}`).toBeGreaterThanOrEqual(4.5);
    }
    // Removed and added lines keep the error and string colors apart.
    expect(await block.locator(".gd").evaluate((el) => getComputedStyle(el).color))
      .not.toBe(await block.locator(".gi").evaluate((el) => getComputedStyle(el).color));
  }
});

test("uses the theme palette for unset or unknown highlighters", async ({ page }) => {
  for (const url of ["./", "test/primary/"]) {
    await page.goto(url);
    await expectThemePalette(codeSample(page));
    await expect(page.locator('link[href$="/assets/css/main.css"]')).toHaveCount(1);
  }
});

test("the theme highlighter stays readable with Bootstrap's default colors", async ({ page }) => {
  await page.goto("test/dual/");
  for (const mode of ["light", "dark"]) {
    await colorMode(page).choose(mode);
    await expectThemePalette(codeSample(page));
  }
});

test("keeps the classic Chulapa palette available as default", async ({ page }) => {
  await page.goto("test/explicit-primary/");
  await expectPalette(codeSample(page), classic);
});

test("the plain highlighter shows uncolored code on neutral surfaces in each mode", async ({ page }) => {
  await page.goto("test/explicit-dark/");
  const { block, keyword } = codeSample(page);
  // A diff and a marked line, as Rouge writes them, each line with its break.
  await block.evaluate((pre) => {
    for (const [name, text] of [["gd", "- removed\n"], ["gi", "+ added\n"], ["hll", "marked\n"]]) {
      const span = document.createElement("span");
      span.className = name;
      span.textContent = text;
      pre.append(span);
    }
  });
  const backgrounds = new Set();
  for (const mode of ["light", "dark"]) {
    await colorMode(page).choose(mode);
    const expected = await block.evaluate((pre) => {
      const probe = document.createElement("span");
      pre.append(probe);
      const resolve = (token) => {
        probe.style.backgroundColor = `var(${token})`;
        return getComputedStyle(probe).backgroundColor;
      };
      const colors = {
        text: getComputedStyle(document.body).color,
        block: resolve("--bs-bg-1"),
        changed: resolve("--bs-bg-2"),
        marked: resolve("--bs-bg-3"),
      };
      probe.remove();
      return colors;
    });
    await expect(block, mode).toHaveCSS("background-color", expected.block);
    await expect(block, mode).toHaveCSS("color", expected.text);
    // Tokens take no color of their own.
    await expect(keyword, mode).toHaveCSS("color", expected.text);
    for (const [name, surface] of [["gd", expected.changed], ["gi", expected.changed], ["hll", expected.marked]]) {
      const line = block.locator(`.${name}`);
      await expect(line, `${mode} ${name}`).toHaveCSS("background-color", surface);
      await expect(line, `${mode} ${name}`).toHaveCSS("display", "block");
      const [contrast] = await readContrasts(line);
      expect(contrast.text, `${mode} ${name}`).toBeGreaterThanOrEqual(4.5);
    }
    backgrounds.add(expected.block);
  }
  expect(backgrounds.size).toBe(2);
});
