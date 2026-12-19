import { test, expect } from "@playwright/test";
import businesses from "../lib/businesses.json";
test("business cards, navigation and career enquiries", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Our Businesses", exact: true }).click();
  const grid = page.locator(".business-grid");
  await expect(grid).toBeInViewport();
  for (const [width, columns] of [
    [1440, 3],
    [1024, 3],
    [768, 2],
    [390, 1],
    [320, 1],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator(".business-entry")).toHaveCount(6);
    expect(
      await grid.evaluate(
        (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
      ),
    ).toBe(columns);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    if (width === 1440 || width === 390) {
      await page.locator("#businesses").scrollIntoViewIfNeeded();
      await page.waitForTimeout(800);
      await page
        .locator("#businesses")
        .screenshot({ path: ".local/businesses" + width + ".png" });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [index, b] of businesses.entries()) {
    const card = page.locator("#business-" + b.id);
    await expect(
      page.locator(".business-links").getByText(b.name, { exact: true }),
    ).toHaveAttribute("href", "/#business-" + b.id);
    const button = card.getByRole("button", { name: /Explore Business/ });
    await button.click();
    const dialog = page.getByRole("dialog", { name: b.name });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("li")).toHaveCount(b.activities.length);
    await expect
      .poll(() =>
        card
          .locator(".business-card img")
          .evaluate((el) => (el as HTMLImageElement).naturalWidth),
      )
      .toBe(960);
    await expect(dialog.getByRole("link")).toHaveAttribute(
      "href",
      "https://wa.me/919384424222?text=" +
        encodeURIComponent(
          "Hello Pradeep Enterprises, I am interested in learning about career opportunities at " +
            b.name +
            ". Please share the available job details and recruitment process.",
        ),
    );
    await page.waitForTimeout(350);
    if (index === 0)
      await page.screenshot({ path: ".local/business-modal.png" });
    if (index % 3 === 0) await page.keyboard.press("Escape");
    else if (index % 3 === 1) await page.mouse.click(3, 3);
    else await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  }
  await page.goto("/jobs/");
  await page.getByLabel("Menu", { exact: true }).click();
  await page.getByRole("link", { name: "Our Businesses", exact: true }).click();
  await expect(grid).toBeInViewport();
  await page.locator(".business-links").getByText("Trinity Webs").click();
  await expect(page.locator("#business-digital")).toBeInViewport();
});
