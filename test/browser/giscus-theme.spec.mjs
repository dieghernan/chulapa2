import { expect, test } from "@playwright/test";

test("reuses the Auto Themer palette in the standalone Giscus stylesheet", async ({ page, baseURL }) => {
  const site = new URL("test/primary/", baseURL);
  const probe = new URL("giscus-color-probe", baseURL);

  await page.goto(site.href);
  const colors = await page.locator("body").evaluate((body) => {
    const button = document.createElement("button");
    button.style.backgroundColor = "var(--bs-primary-bg)";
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
