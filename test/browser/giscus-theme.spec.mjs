import { expect, test } from "@playwright/test";
import { readContrasts } from "./contrast.mjs";

test("reuses the Auto Themer palette in the standalone Giscus stylesheet", async ({ page, baseURL }) => {
  const site = new URL("test/primary/", baseURL);
  const probe = new URL("giscus-color-probe", baseURL);

  await page.goto(site.href);
  const colors = await page.locator("body").evaluate((body) => {
    const button = document.createElement("button");
    button.style.backgroundColor = "var(--bs-accent-fg-emphasis)";
    body.append(button);
    return {
      background: getComputedStyle(body).backgroundColor,
      text: getComputedStyle(body).color,
      button: getComputedStyle(button).backgroundColor,
    };
  });

  await page.route("https://giscus.app/themes/preferred_color_scheme.css", (route) => route.abort());
  await page.route(probe.href, (route) => route.fulfill({
    contentType: "text/html",
    body: `
      <link rel="stylesheet" href="${new URL("assets/css/giscus-theme.css", site)}">
      <main style="background-color:var(--color-canvas-default);color:var(--color-fg-default)">
        <button style="background-color:var(--color-btn-primary-bg)">Test</button>
      </main>`,
  }));
  await page.goto(probe.href);
  await expect(page.locator("main")).toHaveCSS("background-color", colors.background);
  await expect(page.locator("main")).toHaveCSS("color", colors.text);
  await expect(page.getByRole("button")).toHaveCSS("background-color", colors.button);
});

test("the fixed Giscus stylesheets use the site mode under the opposite device preference", async ({ page, baseURL }) => {
  const site = new URL("test/themed/", baseURL);
  const probe = new URL("giscus-fixed-color-probe", baseURL);

  await page.route("https://giscus.app/themes/*.css", (route) => route.abort());
  await page.route((url) => url.pathname === probe.pathname, (route) => {
    const mode = new URL(route.request().url()).searchParams.get("mode");
    const stylesheet = new URL(`assets/css/giscus-theme-${mode}.css`, site);
    return route.fulfill({
      contentType: "text/html",
      body: `
        <link rel="stylesheet" href="${stylesheet}">
        <main style="background-color:var(--color-canvas-default);color:var(--color-fg-default)">
          <button style="background-color:var(--color-btn-primary-bg)">Test</button>
        </main>`,
    });
  });

  for (const [mode, preference] of [["light", "dark"], ["dark", "light"]]) {
    await page.emulateMedia({ colorScheme: preference });
    await page.goto(site.href);
    const colors = await page.locator("body").evaluate((body, mode) => {
      document.documentElement.dataset.bsTheme = mode;
      const button = document.createElement("button");
      button.style.backgroundColor = "var(--bs-accent-fg-emphasis)";
      body.append(button);
      return {
        background: getComputedStyle(body).backgroundColor,
        text: getComputedStyle(body).color,
        button: getComputedStyle(button).backgroundColor,
      };
    }, mode);

    probe.searchParams.set("mode", mode);
    await page.goto(probe.href);
    await expect(page.locator("html")).toHaveCSS("color-scheme", mode);
    await expect(page.locator("main")).toHaveCSS("color-scheme", mode);
    await expect(page.locator("main")).toHaveCSS("background-color", colors.background);
    await expect(page.locator("main")).toHaveCSS("color", colors.text);
    await expect(page.getByRole("button")).toHaveCSS("background-color", colors.button);
  }
});

test("a site without a skin gives Giscus Bootstrap's colors in both modes", async ({ page, baseURL }) => {
  const site = new URL(baseURL);
  const probe = new URL("giscus-default-color-probe", baseURL);

  await page.route("https://giscus.app/themes/*.css", (route) => route.abort());
  await page.route((url) => url.pathname === probe.pathname, (route) => {
    const mode = new URL(route.request().url()).searchParams.get("mode");
    return route.fulfill({
      contentType: "text/html",
      body: `
        <link rel="stylesheet" href="${new URL(`assets/css/giscus-theme-${mode}.css`, site)}">
        <main style="background-color:var(--color-canvas-default);color:var(--color-fg-default)">
          <a href="#" style="color:var(--color-accent-fg)">Link</a>
        </main>`,
    });
  });

  for (const mode of ["light", "dark"]) {
    await page.goto(site.href);
    const colors = await page.locator("body").evaluate((body, mode) => {
      document.documentElement.dataset.bsTheme = mode;
      const link = document.createElement("a");
      link.href = "#";
      link.style.color = "var(--bs-primary-fg-emphasis)";
      body.append(link);
      return {
        background: getComputedStyle(body).backgroundColor,
        text: getComputedStyle(body).color,
        link: getComputedStyle(link).color,
      };
    }, mode);

    probe.searchParams.set("mode", mode);
    await page.goto(probe.href);
    await expect(page.locator("main")).toHaveCSS("background-color", colors.background);
    await expect(page.locator("main")).toHaveCSS("color", colors.text);
    await expect(page.getByRole("link")).toHaveCSS("color", colors.link);
  }
});

// Cerulean and Minty draw white on a light primary, and Quartz's dark mode
// sits on a mid purple, so their own link and primary colors fall short.
test("keeps Giscus links and the main button readable in every mode", async ({ page, baseURL }) => {
  const probe = new URL("giscus-contrast-probe", baseURL);
  await page.route("https://giscus.app/themes/*.css", (route) => route.abort());
  await page.route((url) => url.pathname === probe.pathname, (route) => {
    const skin = new URL(route.request().url()).searchParams.get("skin");
    const mode = new URL(route.request().url()).searchParams.get("mode");
    const stylesheet = new URL(`test/skins/${skin}/assets/css/giscus-theme-${mode}.css`, baseURL);
    return route.fulfill({
      contentType: "text/html",
      body: `
        <link rel="stylesheet" href="${stylesheet}">
        <main style="background-color:var(--color-canvas-default)">
          <a href="#" data-contrast="link" style="color:var(--color-accent-fg)">Link</a>
          <button data-contrast="button" style="color:var(--color-btn-primary-text);background-color:var(--color-btn-primary-bg)">Sign in</button>
          <button data-contrast="hover" style="color:var(--color-btn-primary-text);background-color:var(--color-btn-primary-hover-bg)">Sign in</button>
        </main>`,
    });
  });

  for (const skin of ["cerulean", "minty", "quartz"]) {
    for (const mode of ["light", "dark"]) {
      probe.searchParams.set("skin", skin);
      probe.searchParams.set("mode", mode);
      await page.goto(probe.href);
      for (const reading of await readContrasts(page.locator("[data-contrast]"))) {
        expect(reading.text, `${skin} ${mode} ${reading.name}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  }
});
