import { expect, test } from "@playwright/test";
import { colorMode } from "./color-mode-control.mjs";
import { readContrast } from "./contrast.mjs";

test.use({ reducedMotion: "reduce" });

test("shows the documented Bootstrap component families with one example navbar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const demo = page.locator("#bootstrap-kitchen-sink");
  await expect(page.getByRole("navigation", { name: "Primary", exact: true })).toBeVisible();
  await expect(demo.locator(".navbar")).toHaveCount(1);
  await expect(demo.locator("section").first().getByRole("navigation", { name: "Example navbar" })).toBeVisible();
  for (const heading of [
    "Navbar", "Surfaces and typography", "Images and figures", "Form controls", "Disabled forms",
    "Form sizing", "Input groups", "Floating labels", "Validation", "Accordion",
    "Breadcrumbs", "Buttons and button groups", "Carousel", "Menus",
    "Navigation and tabs", "Pagination", "Popovers and tooltips", "Progress bars",
    "Scrollspy", "Spinners", "Toast", "Alerts", "Badge", "Card", "List group", "Dialog",
    "Avatar", "Chips", "Close button", "Collapse", "Drawer", "Nav overflow", "Placeholder",
    "Stepper", "Toggler",
  ]) {
    await expect(demo.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }
  for (const component of [
    "accordion", "alert", "avatar", "badge", "breadcrumb", "btn-solid", "btn-group",
    "card", "carousel", "chip", "btn-close", "collapse", "dialog", "drawer",
    "list-group", "menu", "nav", "nav-overflow", "pagination", "placeholder", "progress",
    "spinner-border", "stepper", "tab-pane", "toast",
  ]) {
    expect(await demo.locator(`.${component}`).count(), component).toBeGreaterThan(0);
  }
  for (const plugin of ["popover", "scroll", "toggler", "tooltip"]) {
    expect(await demo.locator(`[data-bs-toggle="${plugin}"], [data-bs-spy="${plugin}"]`).count(), plugin)
      .toBeGreaterThan(0);
  }
  const image = demo.getByRole("img", { name: "Illustrated ochre dunes" });
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBe(800);
  await expect(demo.getByRole("combobox", { name: "Region" })).toBeDisabled();
  await expect(demo.getByText("Enter a full email address.")).toBeVisible();
  const breadcrumb = demo.getByRole("navigation", { name: "Example breadcrumb" });
  await expect(breadcrumb.locator(".breadcrumb-divider")).toHaveCount(2);
  const dividerMask = await breadcrumb.locator(".breadcrumb-divider").first()
    .evaluate((element) => getComputedStyle(element, "::before").maskImage);
  expect(dividerMask).toMatch(/^url\(/);
  const currentItem = breadcrumb.locator(".breadcrumb-item").filter({ hasText: "Breadcrumbs" });
  await expect(currentItem).toHaveAttribute("aria-current", "page");
  await expect(currentItem.locator(".breadcrumb-link.active")).toBeVisible();
  // Callouts draw a Bootstrap Icon before the title.
  const iconMask = await demo.locator(".callout-note")
    .evaluate((element) => getComputedStyle(element, "::after").maskImage);
  expect(iconMask).toMatch(/^url\("data:image\/svg\+xml/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // HTML headings need an id for their permalink and table of contents entry.
  const withoutId = await demo.locator(":is(h2, h3, h4):not([id], .card-title)").allTextContents();
  expect(withoutId).toEqual([]);
});

test("runs the interactive examples in the standalone themed demo", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("test/dual/test/auto-themer/kitchen-sink/");
  const demo = page.locator("#bootstrap-kitchen-sink");
  await colorMode(page).choose("dark");

  const summary = demo.locator("summary.accordion-header").filter({ hasText: "Build details" });
  const chevron = summary.locator("svg.accordion-icon");
  await expect(chevron).toHaveCSS("transform", "none");
  await summary.click();
  await expect(chevron).not.toHaveCSS("transform", "none");
  await expect(demo.getByText("Review the build settings for this example.")).toBeVisible();
  await expect(demo.getByText("Review the source settings for this example.")).toBeHidden();

  await demo.getByRole("button", { name: "Dismiss sample alert" }).click();
  await expect(demo.getByText("This sample alert can be dismissed.")).toHaveCount(0);

  await demo.getByRole("button", { name: "Next slide" }).click();
  await expect(demo.locator(".carousel-item.active img")).toHaveAttribute("alt", "Illustrated dunes");

  const menu = demo.getByRole("button", { name: "Menu Below" });
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(demo.locator(".menu").first().getByRole("link", { name: "Palette" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");

  await demo.getByRole("tab", { name: "Details" }).click();
  await expect(demo.getByRole("tabpanel", { name: "Details" })).toBeVisible();

  const scrollspy = demo.getByRole("region", { name: "Scrollable build stages" });
  await scrollspy.scrollIntoViewIfNeeded();
  await scrollspy.evaluate((panel) => { panel.scrollTop = panel.scrollHeight; });
  await expect(demo.getByRole("navigation", { name: "Scrollspy sections" }).getByRole("link", { name: "Publish" }))
    .toHaveClass(/active/);

  await demo.getByRole("button", { name: "Popover top" }).click();
  await expect(page.locator(".popover")).toContainText("Build detail");
  await demo.getByRole("button", { name: "Popover top" }).click();
  await demo.getByRole("button", { name: "Tooltip top" }).hover();
  await expect(page.getByRole("tooltip")).toHaveText("Shows the current build state.");

  await demo.getByRole("button", { name: "Show toast" }).click();
  await expect(demo.locator("#sink-toast")).toBeVisible();
  await demo.getByRole("button", { name: "Close toast" }).click();
  await expect(demo.locator("#sink-toast")).toBeHidden();

  await demo.getByRole("button", { name: "Open static dialog" }).click();
  const dialog = demo.getByRole("dialog", { name: "Confirm the sample" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Confirm sample" }).click();
  await expect(dialog).toBeHidden();
  expect(errors).toEqual([]);
});

test("shares Wandoo's navbar colors between the example and the site header", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("test/skins/wandoo/", { waitUntil: "domcontentloaded" });
  const siteNav = page.getByRole("navigation", { name: "Primary", exact: true });
  const exampleNav = page.getByRole("navigation", { name: "Example navbar" });
  const exampleBrand = exampleNav.getByRole("link", { name: "Kitchen Sink" });
  await expect(exampleNav).toHaveCSS("background-color", "rgb(255, 48, 79)");
  await expect(exampleBrand).toHaveCSS("color", "rgb(0, 0, 0)");

  await colorMode(page).choose("dark");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  const headerBackground = await siteNav.evaluate((nav) => getComputedStyle(nav).backgroundColor);
  const headerBrandColor = await siteNav.locator(".navbar-brand").evaluate((brand) => getComputedStyle(brand).color);
  await expect(exampleNav).toHaveCSS("background-color", headerBackground);
  await expect(exampleBrand).toHaveCSS("color", headerBrandColor);
});

test("preserves Towards' blue navbar and distinct brand and link colors", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("test/skins/towards/", { waitUntil: "domcontentloaded" });
  const navbar = page.getByRole("navigation", { name: "Example navbar" });
  const link = navbar.getByRole("link", { name: "Surfaces" });
  await expect(navbar).toHaveCSS("background-color", "rgb(53, 88, 118)");
  await expect(navbar.getByRole("link", { name: "Kitchen Sink" })).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(link).toHaveCSS("color", "rgb(194, 205, 214)");
  await link.hover();
  await expect(link).toHaveCSS("color", "rgb(226, 231, 235)");

  await colorMode(page).choose("dark");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  const bodyBackground = await page.locator("body").evaluate((body) => getComputedStyle(body).backgroundColor);
  await expect(navbar).toHaveCSS("background-color", bodyBackground);
});

test("inherits the navbar palette in the theme menu at mobile and desktop widths", async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("test/skins/towards/");
    const navbar = page.getByRole("navigation", { name: "Primary", exact: true });
    const selector = colorMode(page);
    const menu = navbar.locator("#site-color-mode-options");
    const dark = menu.getByRole("button", { name: "Dark theme" });
    const navbarBackground = () => navbar.evaluate((nav) => getComputedStyle(nav).backgroundColor);
    await selector.trigger.click();
    await expect(menu).toHaveCSS("background-color", await navbarBackground());
    await expect(dark).toHaveCSS("color", "rgb(194, 205, 214)");
    await expect(selector.selected).toHaveCSS("color", "rgb(255, 255, 255)");
    expect((await readContrast(dark)).text).toBeGreaterThanOrEqual(4.5);
    await dark.hover();
    await expect(dark).toHaveCSS("color", "rgb(226, 231, 235)");

    await selector.trigger.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(dark).toBeFocused();
    await expect(dark).toHaveCSS("outline-style", "solid");
    expect((await readContrast(dark)).focus).toBeGreaterThanOrEqual(3);
    await page.keyboard.press("Enter");
    await expect(selector.trigger).toHaveAttribute("aria-expanded", "false");
    await selector.trigger.click();
    await expect(menu).toHaveCSS("background-color", await navbarBackground());
    expect((await readContrast(menu.getByRole("button", { name: "System theme" }))).text)
      .toBeGreaterThanOrEqual(4.5);
    await page.evaluate(() => localStorage.removeItem("chulapa2-color-mode"));
  }
});

test("runs Navbar, Collapse, Drawer, Nav overflow and Toggler", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  const demo = page.locator("#bootstrap-kitchen-sink");
  const navbar = demo.getByRole("navigation", { name: "Example navbar" });
  const navbarToggle = navbar.getByRole("button", { name: "Open example navigation" });
  await navbarToggle.focus();
  await page.keyboard.press("Enter");
  const navbarMenu = page.getByRole("dialog", { name: "Kitchen Sink navigation" });
  await expect(navbarMenu.getByRole("link", { name: "Surfaces" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(navbarMenu).toBeHidden();
  await expect(navbarToggle).toBeFocused();

  const notes = demo.getByRole("button", { name: "Toggle build notes" });
  await notes.click();
  await expect(notes).toHaveAttribute("aria-expanded", "true");
  await expect(demo.getByText("Review the generated files before publication.")).toBeVisible();
  await notes.click();
  await expect(notes).toHaveAttribute("aria-expanded", "false");

  const drawerTrigger = demo.getByRole("button", { name: "Open build drawer" });
  await drawerTrigger.click();
  const drawer = demo.getByRole("dialog", { name: "Build summary" });
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(drawerTrigger).toBeFocused();

  const overflow = demo.getByRole("navigation", { name: "Overflow example" });
  await overflow.getByRole("button", { name: "More" }).click();
  await expect(overflow.locator(".nav-overflow-menu").getByRole("link", { name: "Interactive components" }))
    .toBeVisible();
  await page.keyboard.press("Escape");

  const toggler = demo.getByRole("button", { name: "Toggle surface tint" });
  const panel = demo.locator("#sink-toggler-surface");
  await toggler.click();
  await expect(panel).toHaveClass(/\bbg-2\b/);
  await toggler.click();
  await expect(panel).not.toHaveClass(/\bbg-2\b/);

  await demo.getByRole("button", { name: "Close sample" }).click();
  await expect(demo.locator("#sink-close-panel")).toHaveCount(0);
  await expect(demo.getByRole("button", { name: "Disabled close button" })).toBeDisabled();

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(navbarToggle).toBeHidden();
  await expect(navbar.getByRole("link", { name: "Surfaces" })).toBeVisible();
});

test("runs the Bootstrap 6 additions: combobox, one-time code, datepicker, strength and validation", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("./");
  const section = page.locator("#sink-b6");
  for (const heading of [
    "Button variants", "Checks, switches and field cards", "Ranges and password strength",
    "Form adornments and one-time codes", "Combobox and datepicker", "Validation on submit",
    "Table layouts", "Card variants", "Accordion variants", "Dialog sizes and drawer placements",
    "Menu variants", "Toast variants and horizontal collapse", "Helpers and utilities",
  ]) {
    await expect(section.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }

  await section.locator("#sink-b6-country").click();
  await section.locator(".menu-item", { hasText: "Portugal" }).click();
  await expect(section.locator("#sink-b6-country")).toHaveValue("Portugal");
  await expect(section.locator('input[name="country"]')).toHaveValue("pt");

  await section.locator("#sink-b6-otp").focus();
  await page.keyboard.type("123456");
  await expect(section.locator("#sink-b6-otp")).toHaveValue("123456");

  // The input's calendar opens as a popup on the body, apart from the inline one.
  const popup = page.locator('body > [data-vc="calendar"][data-vc-input]');
  await expect(popup).toHaveCount(0);
  await section.locator("#sink-b6-date").click();
  await expect(popup).toBeVisible();
  await page.keyboard.press("Escape");

  await section.locator("#sink-b6-new-password").fill("Tr0ub4dor&3xyz");
  await expect(section.locator(".strength-text")).not.toBeEmpty();

  // Bootstrap 6 styles failed fields with :user-invalid after a submit attempt.
  const required = section.locator("#sink-b6-required");
  const border = () => required.evaluate((field) => getComputedStyle(field).borderColor);
  const validBorder = await border();
  await section.getByRole("button", { name: "Subscribe" }).click();
  await expect(required).toBeFocused();
  expect(await required.evaluate((field) => field.matches(":user-invalid"))).toBe(true);
  await expect.poll(border).not.toBe(validBorder);
  await expect(section.getByText("Enter an email address to subscribe.")).toBeVisible();
  expect(errors).toEqual([]);
});

// The public demo keeps chulapa's include path and ships no theme assets (#146).
test("renders the public Bootstrap demo with remote sample photos", async ({ page }) => {
  await page.route(/picsum\.photos/, (route) => route.abort());
  await page.goto("test/snippets/bootstrapdemo/");
  const demo = page.locator("#bootstrap-demo");
  const tabs = demo.getByRole("tablist", { name: "Tabs", exact: true });
  await expect(tabs.getByRole("tab")).toHaveCount(3);
  await expect(tabs.locator("li:not([role=presentation])")).toHaveCount(0);
  for (const heading of ["Navbars", "Buttons", "Typography", "Tables", "Forms", "Navs", "Indicators",
    "Progress", "Containers", "Dialogs and overlays", "Helpers and utilities"]) {
    await expect(demo.getByRole("heading", { level: 2, name: heading, exact: true })).toBeVisible();
  }
  const city = demo.locator('[aria-controls="bsd-combobox-search-menu"]').first();
  await expect(city).toHaveAccessibleName("City with search Select a city…");
  await city.click();
  await demo.locator("#bsd-combobox-search-menu [data-bs-value=madrid]").click();
  await expect(city).toHaveAccessibleName("City with search Madrid");
  const sources = await demo.locator("img").evaluateAll((images) => images.map((image) => image.getAttribute("src")));
  expect(sources.length).toBeGreaterThan(0);
  for (const source of sources) expect(source).toMatch(/^https:\/\/picsum\.photos\/seed\//);

  // The primary navbar follows the page's color mode, with one label color.
  const navbar = demo.getByRole("navigation", { name: "Primary navbar example" });
  await expect(navbar).not.toHaveAttribute("data-bs-theme");
  const label = await navbar.locator(".navbar-brand").evaluate((brand) => getComputedStyle(brand).color);
  for (const link of await navbar.locator(".nav-link").all()) await expect(link).toHaveCSS("color", label);
  // The unavailable arrows have a name without ARIA on a plain span.
  const arrow = demo.getByRole("navigation", { name: "Default pagination" }).locator(".disabled .page-link");
  await expect(arrow).toContainText("Previous");
  await expect(arrow).not.toHaveAttribute("aria-label");

  const popover = demo.locator('[data-bs-toggle="popover"]').first();
  await popover.click();
  await expect(page.locator(".popover")).toBeVisible();
});
