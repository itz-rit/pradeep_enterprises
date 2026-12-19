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
  for (const path of ["/", "/jobs/"]) {
    await page.goto(path);
    await expect(
      page.locator("#openings input, #openings select, .filters"),
    ).toHaveCount(0);
    await expect(page.getByText("5 open roles")).toBeVisible();
    await expect(page.locator("article")).toHaveCount(5);
  }
  await page
    .locator("article")
    .filter({ hasText: "Helper" })
    .getByText("View Details")
    .click();
  await page.locator("aside .apply").click();
  await expect(page.locator("#field-Position")).toHaveValue(/Helper/);
  await page.goto("/contact");
  await expect(page.getByText("Download WhatsApp QR code")).toHaveAttribute(
    "download",
    "recruitment.png",
  );
});
