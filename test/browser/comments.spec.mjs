import { expect, test } from "@playwright/test";

const loader = "https://disfora.com/public/disfora.js";
const loaderSelector = `script[src="${loader}"]`;

test("renders a site-owned custom widget only where comments are enabled", async ({ page }) => {
  await page.goto("test/comments/custom/enabled/");
  const widget = page.locator("main > #chulapa-comments #custom-comment-fixture");
  await expect(widget).toHaveText("Custom comments on Comments fixture.");
  await expect(widget).toHaveAttribute("data-language", "es");
  await expect(widget).toHaveAttribute("data-ready", "true");

  await page.goto("test/comments/custom/disabled/");
  await expect(page.locator("#chulapa-comments")).toHaveCount(0);
  await page.goto("test/comments/custom-empty/enabled/");
  await expect(page.locator("#chulapa-comments")).toHaveCount(0);
});

test("loads Disfora once on enabled pages and lets it read the page language", async ({ page, baseURL }) => {
  const requests = [];
  await page.route(loader, route => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  await page.goto("test/comments/disfora/enabled/");
  const script = page.locator(loaderSelector);
  const widget = page.locator("#chulapa-comments [data-disfora-comments]");
  await expect(widget).toHaveAttribute("data-page-url", new URL("test/comments/disfora/enabled/", baseURL).href);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(script).toHaveCount(1);
  await expect(script).toHaveAttribute("async", "");
  await expect(script).toHaveAttribute("data-floating-button", "false");
  expect(await script.getAttribute("data-lang")).toBeNull();
  await expect(page.locator("meta[name=disfora-site-verification]")).toHaveCount(0);
  expect(requests).toEqual([loader]);

  await page.goto("test/comments/disfora/disabled/");
  await expect(page.locator("#chulapa-comments")).toHaveCount(0);
  await expect(script).toHaveCount(0);
  expect(requests).toEqual([loader]);
});

test("renders Disfora options, preserves an explicit thread and verifies the homepage", async ({ page, baseURL, request }) => {
  await page.route(loader, route => route.fulfill({ contentType: "text/javascript", body: "" }));
  await page.goto("test/comments/disfora-options/enabled/");
  const script = page.locator(loaderSelector);
  await expect(page.locator("#chulapa-comments #disfora-widget")).toHaveCount(1);
  await expect(script).toHaveAttribute("data-floating-button", "true");
  await expect(script).toHaveAttribute("data-position", "bottom-left");
  await expect(script).toHaveAttribute("data-lang", "en");
  await expect(page.locator("meta[name=disfora-site-verification]")).toHaveCount(0);

  await page.goto("test/comments/disfora-options/pinned/");
  await expect(page.locator("[data-disfora-comments]")).toHaveAttribute(
    "data-page-url", new URL("test/comments/disfora-options/original/?topic=one&view=all", baseURL).href
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://example.com/seo/");
  await expect(page.locator("#disfora-widget")).toHaveCount(0);

  const home = await request.get("test/comments/disfora-options/");
  expect((await home.text()).split("\n")).toContain(
    '    <meta name="disfora-site-verification" content="verify&quot;&amp;fixture">'
  );
  await page.goto("test/comments/disfora-options/");
  await expect(page.locator("meta[name=disfora-site-verification]")).toHaveAttribute("content", 'verify"&fixture');
  await expect(script).toHaveCount(0);
});

// Disfora reads its --dfs-* variables inside a shadow root on each host.
async function readDisforaHost(page) {
  return page.evaluate(() => {
    let host = document.querySelector("[data-disfora-shadow-host]");
    if (!host) {
      host = document.createElement("div");
      host.setAttribute("data-disfora-shadow-host", "");
      host.attachShadow({ mode: "open" }).innerHTML =
        '<p style="background: var(--dfs-surface, rgb(1, 2, 3)); color: var(--dfs-accent, rgb(1, 2, 3)); ' +
        'border: 1px solid; border-radius: var(--dfs-btn-radius, 3px); font-family: var(--dfs-font-family, serif)">x</p>';
      document.querySelector("#chulapa-comments").append(host);
    }
    const probe = document.createElement("span");
    document.body.append(probe);
    probe.style.cssText = "background: var(--bs-bg-body); color: var(--bs-primary-fg-emphasis); border: 1px solid; " +
      "border-radius: var(--bs-btn-input-border-radius); font-family: var(--bs-body-font-family)";
    const read = element => {
      const style = getComputedStyle(element);
      return [style.backgroundColor, style.color, style.borderTopLeftRadius, style.fontFamily];
    };
    const result = { widget: read(host.shadowRoot.querySelector("p")), theme: read(probe) };
    probe.remove();
    return result;
  });
}

test("maps the skin tokens to Disfora's public variables in both color modes", async ({ page }) => {
  await page.route(loader, route => route.fulfill({ contentType: "text/javascript", body: "" }));
  await page.goto("test/comments/disfora/enabled/");
  for (const mode of ["light", "dark"]) {
    await page.evaluate(theme => document.documentElement.setAttribute("data-bs-theme", theme), mode);
    const { widget, theme } = await readDisforaHost(page);
    expect(widget, mode).toEqual(theme);
  }
  const { widget } = await readDisforaHost(page);
  expect(widget[0]).not.toBe("rgb(1, 2, 3)");

  // Code blocks take a shade of the page with code in the body text, and the
  // main buttons keep the emphasized accent through the widget's own fill.
  for (const mode of ["light", "dark"]) {
    await page.evaluate(theme => document.documentElement.setAttribute("data-bs-theme", theme), mode);
    const fills = await page.evaluate(() => {
      const host = document.querySelector("[data-disfora-shadow-host]");
      const read = (background, color) => {
        const probe = document.createElement("span");
        probe.style.cssText = `background-color: ${background}; color: ${color}`;
        host.append(probe);
        const style = getComputedStyle(probe);
        const value = [style.backgroundColor, style.color];
        probe.remove();
        return value;
      };
      return {
        code: read("var(--dfs-fill)", "var(--dfs-fill-content)"),
        shade: read("color-mix(in oklch, var(--bs-fg-body) 10%, var(--bs-bg-body))", "var(--bs-fg-body)"),
        button: read("var(--df-color-fill)", "var(--df-color-fill-content)"),
        layerButton: read("var(--dfa-color-fill)", "var(--dfa-color-fill-content)"),
        accent: read("var(--bs-accent-fg-emphasis)", "var(--bs-bg-body)"),
      };
    });
    expect(fills.code, mode).toEqual(fills.shade);
    expect(fills.button, mode).toEqual(fills.accent);
    expect(fills.layerButton, mode).toEqual(fills.accent);
  }

  // Disfora resets color-scheme on the layer of its floating button and menus.
  for (const mode of ["light", "dark"]) {
    await page.evaluate(theme => document.documentElement.setAttribute("data-bs-theme", theme), mode);
    const { layer, theme } = await page.evaluate(() => {
      const names = { "--dfs-surface": "--bs-bg-body", "--dfa-color-fill": "--bs-accent-fg-emphasis", "--dfs-edge": "--bs-border-color" };
      const host = document.createElement("div");
      host.setAttribute("data-disfora-shadow-host", "");
      host.style.setProperty("color-scheme", "initial", "important");
      document.body.append(host);
      const read = (parent, name) => {
        const probe = document.createElement("span");
        probe.style.backgroundColor = `var(${name})`;
        parent.append(probe);
        const color = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return color;
      };
      const result = {
        layer: Object.keys(names).map(name => read(host, name)),
        theme: Object.values(names).map(name => read(document.body, name)),
      };
      host.remove();
      return result;
    });
    expect(layer, mode).toEqual(theme);
  }

  await page.goto("test/comments/disfora-options/enabled/");
  const dashboard = await readDisforaHost(page);
  expect(dashboard.widget.slice(0, 3)).toEqual(["rgb(1, 2, 3)", "rgb(1, 2, 3)", "3px"]);
  expect(dashboard.widget[3]).toBe("serif");
});
