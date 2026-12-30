import { expect, test, type Page } from "@playwright/test";

// The demo site has two parent pages: "Configuration" at the top level and "Fruit" nested inside "Examples".
const FRUIT = "/examples/fruit/";
const APPLES = "/examples/fruit/apples/";
const CONFIGURATION = "/configuration/";
const OTHER = "/getting-started/";
const PLAIN = "/examples/plain/";

/** The sidebar entry of a parent page: its link, the caret beside it and the list under it. */
function parent(page: Page, href: string) {
  const item = page.locator(`nav.sidebar li.parent-page:has(> a[href="${href}"])`);
  return {
    link: item.locator("> a"),
    caret: item.locator("> details > summary"),
    details: item.locator("> details"),
  };
}

const sidebarLink = (page: Page, href: string) => page.locator(`nav.sidebar a[href="${href}"]`);

async function expectOpen(page: Page, href: string, open: boolean) {
  const { details } = parent(page, href);
  if (open) await expect(details).toHaveAttribute("open", "");
  else await expect(details).not.toHaveAttribute("open");
}

test.describe("structure", () => {
  test("a parent page is a link with its children nested under it", async ({ page }) => {
    await page.goto(OTHER);
    const fruit = parent(page, FRUIT);
    await expect(fruit.link).toHaveText("Fruit");
    await expect(fruit.details.locator("> ul > li > a")).toHaveText(["Apples", "Pears"]);
    // The page is not repeated inside its own list.
    await expect(page.locator(`nav.sidebar a[href="${FRUIT}"]`)).toHaveCount(1);
  });

  test("the caret is named after the group for screen readers", async ({ page }) => {
    await page.goto(OTHER);
    await expect(parent(page, FRUIT).caret).toHaveText("Fruit");
    await expect(parent(page, FRUIT).caret.locator(".group-label")).toHaveClass(/sr-only/);
  });

  test("ordinary groups and links are left alone", async ({ page }) => {
    await page.goto(OTHER);
    await expect(page.locator("nav.sidebar summary .group-label:not(.sr-only)")).toHaveText(["Examples"]);
    await expect(sidebarLink(page, PLAIN)).toHaveText("Plain Page");
  });

  test("an item with the marker set to false stays an ordinary item", async ({ page }) => {
    await page.goto(OTHER);
    // "Plain Page" is the first item of "Examples" and carries `"data-parent-page": false` in the demo's config.
    const examples = page.locator("nav.sidebar li:not(.parent-page) > details", {
      has: page.locator("> summary .group-label", { hasText: "Examples" }),
    });
    await expect(examples.locator(`> ul > li > a[href="${PLAIN}"]`)).toHaveText("Plain Page");
    await expect(page.locator("nav.sidebar li.parent-page")).toHaveCount(2);
  });

  test("the caret lines up with the link's row and with other carets", async ({ page }) => {
    await page.goto(OTHER);
    const fruit = parent(page, FRUIT);
    const link = (await fruit.link.boundingBox())!;
    const caret = (await fruit.caret.locator("svg").boundingBox())!;
    const otherCaret = (await page
      .locator("nav.sidebar li:not(.parent-page) > details > summary svg")
      .first()
      .boundingBox())!;
    expect(Math.abs(caret.y + caret.height / 2 - (link.y + link.height / 2))).toBeLessThan(1.5);
    expect(Math.abs(caret.x + caret.width - (otherCaret.x + otherCaret.width))).toBeLessThan(1.5);
  });

  test("previous and next links keep the parent page ahead of its children", async ({ page }) => {
    await page.goto(FRUIT);
    await expect(page.locator('a[rel="prev"]')).toHaveAttribute("href", PLAIN);
    await expect(page.locator('a[rel="next"]')).toHaveAttribute("href", APPLES);
  });
});

test.describe("theming", () => {
  /** The parts of an element's look that tell a heading from a page. */
  const look = (el: Element) => {
    const style = getComputedStyle(el);
    return { size: style.fontSize, weight: style.fontWeight, colour: style.color };
  };
  const examplesSummary = (page: Page) =>
    page.locator("nav.sidebar li:not(.parent-page) > details > summary", { hasText: "Examples" });

  test("every link in the sidebar's lists has the page class, and no other link does", async ({ page }) => {
    await page.goto(OTHER);
    const inLists = page.locator("nav.sidebar ul.top-level a");
    expect(await inLists.count()).toBeGreaterThan(5);
    await expect(page.locator("nav.sidebar ul.top-level a:not(.sidebar-page)")).toHaveCount(0);
    await expect(page.locator(".sidebar-page")).toHaveCount(await inLists.count());
    // The demo has a GitHub link in the header and in the phone menu's footer.
    await expect(page.locator('a[href^="https://github.com/"]').first()).not.toHaveClass(/sidebar-page/);
  });

  test("a parent page looks like a group heading at any depth, and a plain page does not", async ({ page }) => {
    await page.goto(OTHER);
    const heading = await examplesSummary(page).locator(".group-label span").evaluate(look);
    expect(await parent(page, FRUIT).link.evaluate(look)).toEqual(heading);
    expect(await parent(page, CONFIGURATION).link.evaluate(look)).toEqual(heading);
    expect(await sidebarLink(page, PLAIN).evaluate(look)).not.toEqual(heading);
  });

  test("a parent page's row is as tall as a group heading's", async ({ page }) => {
    await page.goto(OTHER);
    const heading = (await examplesSummary(page).boundingBox())!;
    const fruit = (await parent(page, FRUIT).link.boundingBox())!;
    expect(Math.abs(fruit.height - heading.height)).toBeLessThan(0.75);
  });

  test("a site's CSS can style pages and parent pages through the classes", async ({ page }) => {
    await page.goto(OTHER);
    await page.addStyleTag({
      content: `
        .sidebar-page { text-decoration: underline; }
        .parent-page > .sidebar-page { padding-block: 0.5em; }`,
    });
    const line = (el: Element) => getComputedStyle(el).textDecorationLine;
    expect(await parent(page, FRUIT).link.evaluate(line)).toBe("underline");
    expect(await sidebarLink(page, PLAIN).evaluate(line)).toBe("underline");
    expect(await examplesSummary(page).locator(".group-label span").evaluate(line)).toBe("none");
    // One class is enough to replace the plugin's own rule for the row.
    expect(await parent(page, FRUIT).link.evaluate((el) => getComputedStyle(el).paddingBlockStart)).not.toBe(
      await sidebarLink(page, PLAIN).evaluate((el) => getComputedStyle(el).paddingBlockStart),
    );
    const fruit = await parent(page, FRUIT).link.evaluate((el) => parseFloat(getComputedStyle(el).paddingBlockStart));
    const size = await parent(page, FRUIT).link.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(fruit).toBeCloseTo(size * 0.5, 1);
  });
});

test.describe("clicks", () => {
  test("clicking a parent page from another page opens it and leaves an open list open", async ({ page }) => {
    await page.goto(OTHER);
    await expectOpen(page, FRUIT, true);
    await parent(page, FRUIT).link.click();
    await expect(page).toHaveURL(FRUIT);
    await expect(parent(page, FRUIT).link).toHaveAttribute("aria-current", "page");
    await expectOpen(page, FRUIT, true);
  });

  test("clicking a parent page from another page leaves a collapsed list collapsed", async ({ page }) => {
    await page.goto(OTHER);
    await parent(page, FRUIT).caret.click();
    await expectOpen(page, FRUIT, false);
    await expect(page).toHaveURL(OTHER);
    await parent(page, FRUIT).link.click();
    await expect(page).toHaveURL(FRUIT);
    await expectOpen(page, FRUIT, false);
  });

  test("clicking the parent page you are on expands and collapses its list without reloading", async ({ page }) => {
    await page.goto(FRUIT);
    let loads = 0;
    page.on("load", () => loads++);
    const fruit = parent(page, FRUIT);
    await fruit.link.click();
    await expectOpen(page, FRUIT, false);
    await fruit.link.click();
    await expectOpen(page, FRUIT, true);
    await fruit.link.focus();
    await page.keyboard.press("Enter");
    await expectOpen(page, FRUIT, false);
    expect(loads).toBe(0);
  });

  test("the caret always expands and collapses", async ({ page }) => {
    await page.goto(FRUIT);
    const fruit = parent(page, FRUIT);
    await fruit.caret.click();
    await expectOpen(page, FRUIT, false);
    await fruit.caret.click();
    await expectOpen(page, FRUIT, true);
    await page.goto(OTHER);
    await parent(page, FRUIT).caret.click();
    await expectOpen(page, FRUIT, false);
    await expect(page).toHaveURL(OTHER);
  });

  test("clicking a parent page from one of its children opens the parent", async ({ page }) => {
    await page.goto(APPLES);
    await expectOpen(page, FRUIT, true);
    await parent(page, FRUIT).link.click();
    await expect(page).toHaveURL(FRUIT);
    await expectOpen(page, FRUIT, true);
  });

  test("a modified click on the current parent page is left to the browser", async ({ page }) => {
    await page.goto(FRUIT);
    await parent(page, FRUIT)
      .link.click({ modifiers: ["Shift"] })
      .catch(() => {});
    await expectOpen(page, FRUIT, true);
  });

  test("a top-level parent page behaves the same way", async ({ page }) => {
    await page.goto(OTHER);
    const config = parent(page, CONFIGURATION);
    await expect(config.link).toHaveClass(/large/);
    await config.link.click();
    await expect(page).toHaveURL(CONFIGURATION);
    await expectOpen(page, CONFIGURATION, true);
    await parent(page, CONFIGURATION).link.click();
    await expectOpen(page, CONFIGURATION, false);
    await parent(page, CONFIGURATION).caret.click();
    await expectOpen(page, CONFIGURATION, true);
  });
});

test.describe("remembered state", () => {
  test("a list expanded with the page name stays expanded on other pages", async ({ page }) => {
    await page.goto(OTHER);
    await parent(page, FRUIT).caret.click();
    await parent(page, FRUIT).link.click();
    await expect(page).toHaveURL(FRUIT);
    await expectOpen(page, FRUIT, false);
    await parent(page, FRUIT).link.click();
    await expectOpen(page, FRUIT, true);
    await sidebarLink(page, APPLES).click();
    await expect(page).toHaveURL(APPLES);
    await expectOpen(page, FRUIT, true);
    await sidebarLink(page, OTHER).click();
    await expect(page).toHaveURL(OTHER);
    await expectOpen(page, FRUIT, true);
  });

  test("a list collapsed with the page name stays collapsed on other pages and after a reload", async ({ page }) => {
    await page.goto(OTHER);
    await parent(page, FRUIT).link.click();
    await expect(page).toHaveURL(FRUIT);
    await parent(page, FRUIT).link.click();
    await expectOpen(page, FRUIT, false);
    await sidebarLink(page, OTHER).click();
    await expect(page).toHaveURL(OTHER);
    await expectOpen(page, FRUIT, false);
    await parent(page, FRUIT).link.click();
    await expect(page).toHaveURL(FRUIT);
    await expectOpen(page, FRUIT, false);
    await page.reload();
    await expectOpen(page, FRUIT, false);
  });

  test("one parent page's state does not affect another's", async ({ page }) => {
    await page.goto(FRUIT);
    await parent(page, FRUIT).link.click();
    await expectOpen(page, FRUIT, false);
    await expectOpen(page, CONFIGURATION, true);
    await sidebarLink(page, OTHER).click();
    await expect(page).toHaveURL(OTHER);
    await expectOpen(page, FRUIT, false);
    await expectOpen(page, CONFIGURATION, true);
  });
});

test.describe("phone width", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the parent page opens from the menu and toggles when current", async ({ page }) => {
    await page.goto(OTHER);
    await page.locator("button.sl-menu-button").click();
    await parent(page, FRUIT).link.click();
    await expect(page).toHaveURL(FRUIT);
    await page.locator("button.sl-menu-button").click();
    await expectOpen(page, FRUIT, true);
    await parent(page, FRUIT).link.click();
    await expectOpen(page, FRUIT, false);
    await parent(page, FRUIT).caret.click();
    await expectOpen(page, FRUIT, true);
  });
});
