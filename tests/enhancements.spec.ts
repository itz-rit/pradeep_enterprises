import { test, expect } from "@playwright/test";
import jobs from "../lib/jobs.json";
import services from "../lib/services.json";
test("public routes, images, anchors and responsive pages", async ({
  page,
}) => {
  test.setTimeout(210000);
  const targets = new Set<string>(),
    pages = [
      "",
      "services",
      "about",
      "contact",
      "jobs",
      "faq",
      "benefits",
      "privacy",
      ...jobs.map((j) => "jobs/" + j.slug),
    ];
  const ids = new Map<string, string[]>();
  for (const path of pages) {
    await page.goto("/" + path);
    await expect(page.locator("h1")).toHaveCount(1);
    await page.evaluate(() =>
      Promise.all(
        [...document.images].map((img) => {
          const probe = new Image();
          probe.src = img.src;
          return probe.decode();
        }),
      ),
    );
    if (!path) {
      for (const toggle of await page.locator(".nav-toggle").all()) {
        await toggle.click();
        await expect(page.locator(".subnav")).toBeVisible();
        for (const link of await page.locator(".subnav a").all())
          targets.add((await link.getAttribute("href"))!);
        await page.keyboard.press("Escape");
      }
    }
    ids.set(
      path,
      await page.locator("[id]").evaluateAll((els) => els.map((e) => e.id)),
    );
    for (const href of await page
      .locator("a")
      .evaluateAll((els) => els.map((e) => e.getAttribute("href") || "")))
      if (href.startsWith("/") && !href.endsWith("png")) targets.add(href);
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth),
          path + " " + width,
        )
        .toBeLessThanOrEqual(width);
      if (
        ["services", "about", "jobs", "contact", "faq", ""].includes(path) &&
        [1440, 390].includes(width)
      ) {
        await page.waitForTimeout(380);
        await page.screenshot({
          path: ".local/" + (path || "landing") + width + ".png",
        });
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  for (const link of targets) {
    const [url, id] = link.split("#"),
      path = url.split("/").filter(Boolean).join("/");
    expect.soft(ids.has(path), link).toBeTruthy();
    if (id) expect.soft(ids.get(path), link).toContain(id);
  }
});
test("four enquiry drafts, Tamil name, validation, editing and routing", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/services/");
  const f = (key: string) => page.locator("#field-" + key);
  for (const s of services.slice(0, 3)) {
    await page.locator("#" + s.id + " button").click();
    await expect(f("Appliance")).toHaveValue(s.title.replace(" Service", ""));
  }
  await page.goto("/");
  await page.locator("#business-cafe .business-card button").click();
  await page.getByRole("dialog").getByText("Business enquiry").click();
  await expect(f("Business")).toHaveValue("Seyon Cafe");
  for (const kind of ["Business", "Job", "Service", "General"]) {
    const click = (s: string) =>
      page.getByRole("button", { name: s, exact: true }).click();
    await click(kind + " Enquiry");
    await f("Name").fill("அருண் குமார்");
    await f("Mobile").fill("123");
    await click("Preview message");
    await expect(
      page.getByText("Enter a 10-digit Indian mobile number."),
    ).toBeVisible();
    await f("Mobile").fill("+91 98765 43210");
    for (const field of await page
      .locator(".field-grid input,.field-grid textarea")
      .all())
      if (!(await field.inputValue())) await field.fill("Test & #1");
    for (const select of await page.locator(".field-grid select").all())
      await select.selectOption({ index: 1 });
    await click("Preview message");
    const draft = await page.locator("#draft pre").innerText();
    expect(draft).toContain("அருண் குமார்");
    const url = new URL(
      (await page.getByText("Continue to WhatsApp").getAttribute("href"))!,
    );
    expect(url.host).toBe("wa.me");
    expect(url.pathname).toBe(
      kind === "Job" ? "/919384424222" : "/919384424111",
    );
    expect(url.searchParams.get("text")).toBe(draft);
    await click("Copy Message");
    expect(
      (await page.evaluate(() => navigator.clipboard.readText())).replaceAll(
        "\r",
        "",
      ),
    ).toBe(draft);
    await click("Edit details");
    await click("Clear Form");
    await expect(f("Name")).toHaveValue("");
  }
});
test("FAQ interaction and careers", async ({ page }) => {
  await page.goto("/faq/");
  const search = page.getByLabel("Search questions");
  await search.fill("nonsensezzz");
  await expect(page.getByText(/No matching questions/)).toBeVisible();
  await page.getByText("Clear search", { exact: true }).click();
  await page
    .getByRole("button", { name: "Provident Fund", exact: true })
    .click();
  await expect(page.locator(".question")).toHaveCount(5);
  await search.fill("Universal");
  await expect(page.locator(".question")).toHaveCount(1);
  await page.getByText("Clear search", { exact: true }).click();
  await page.getByText("Expand All").click();
  await expect(page.locator(".question [aria-expanded=true]")).toHaveCount(35);
  await page.getByText("Collapse All").click();
  for (const btn of await page.locator(".question button").all()) {
    await btn.press("Enter");
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    await btn.press("Enter");
  }
  await page.goto("/faq/#question-what-is-a-uan");
  await expect(page.locator("#question-what-is-a-uan button")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await page.goto("/jobs/");
  await page.getByText("Technical & Field Service").click();
  await expect(page.locator("article")).toHaveCount(2);
  await page.getByText("Office & Administration").click();
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByText("Leadership & Management").click();
  await expect(page.locator("article")).toHaveCount(2);
});
