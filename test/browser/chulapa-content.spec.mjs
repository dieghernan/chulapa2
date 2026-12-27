import { expect, test } from "@playwright/test";

const graphOf = async (page) => JSON.parse(await page.locator('head script[type="application/ld+json"]').textContent())["@graph"];

test("completes an author without a name from the site author (#318)", async ({ page, request }) => {
  await page.goto("test/posts/lavapies/");
  const author = page.getByRole("complementary", { name: "Author" });
  await expect(author.getByRole("link", { name: "Fixture Author" })).toHaveAttribute("href", /\/test\/article\/$/);
  await expect(author.locator(".p-region")).toHaveText("Usera, Madrid");
  await expect(author.locator(".p-region")).toHaveAttribute("href", /query=Usera%2C\+Madrid$/);
  await expect(author.getByRole("link", { name: "GitHub" })).toBeVisible();

  // The site author signs the article, with the location of this post.
  const graph = await graphOf(page);
  const article = graph.find((node) => [node["@type"]].flat().includes("BlogPosting") || [node["@type"]].flat().includes("Article"));
  const person = graph.find((node) => node["@id"] === article.author["@id"]);
  expect(person).toMatchObject({ "@type": "Person", name: "Fixture Author", homeLocation: { name: "Usera, Madrid" } });
  expect(person["@id"]).toMatch(/\/#author$/);

  // Lists mark the same author, and other posts keep the site's location.
  await page.goto("test/tags/");
  const regions = await page.locator(".h-entry:not(main)").evaluateAll((items) => Object.fromEntries(items.map((item) =>
    [item.querySelector(".p-name a").textContent.trim(), item.querySelector(".p-author .p-region")?.textContent])));
  expect(regions["Walking around Lavapiés"]).toBe("Usera, Madrid");
  expect(regions["Taxis after dinner"]).toBe("Madrid");
});

test("renders content written for chulapa", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("test/article/chulapa/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A page from chulapa");
  await expect(page.getByText("It keeps its front matter")).toBeVisible();
  await expect(page.locator('head meta[property="og:title"]')).toHaveAttribute("content", "Shared from chulapa");
  await expect(page.locator('head meta[property="og:image"]')).toHaveAttribute("content", /juan-gomez/);
  await expect(page.getByRole("link", { name: "Read the guide" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Articles" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Author" })).toContainText("Fixture Author");
  await expect(page.locator("#chulapa-toc a")).toHaveText(["Getting started", "Opening hours"]);
  await expect(page.locator(".chulapa-figure figcaption")).toHaveText("The main hall");
  await expect(page.locator(".callout-important")).toBeVisible();
  await expect(page.getByRole("cell", { name: "10:00" })).toBeVisible();
  // .d-block keeps an alert's code and text on the lines of its paragraph.
  await expect(page.locator(".alert")).toHaveCSS("display", "block");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
