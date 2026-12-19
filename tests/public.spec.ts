import { test, expect } from "@playwright/test";
test("careers", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByText("Build your career", { exact: false }),
  ).toBeVisible();
  for (const width of [1440, 1280, 1024, 768, 430, 390, 375, 320, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(500);
    if ([1440, 390].includes(width))
      await page.screenshot({ path: ".local/home" + width + ".png" });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.getByLabel("Next slide").click();
  await expect(page.getByText("into the field.")).toBeVisible();
  await page.goto("/jobs");
  await page.getByLabel("Search jobs").fill("tools");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByLabel("Maximum salary").fill("11000");
  await expect(page.locator("article")).toHaveCount(0);
  await page.getByText("Clear filters").click();
  await page
    .getByLabel("Experience", { exact: true })
    .selectOption({ label: "Entry-level opportunity" });
  await page.getByText("View Details").click();
  await expect(page.getByText("WhatsApp enquiry")).toHaveAttribute(
    "href",
    /Helper/,
  );
  await page.goto("/contact");
  await expect(page.getByText("Download WhatsApp QR code")).toHaveAttribute(
    "download",
    "",
  );
});
