import { test, expect } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { DatabaseSync } from "node:sqlite";
import { unlinkSync } from "node:fs";
test("local candidate and recruiter journey", async ({ page }) => {
  test.skip(!!process.env.SUPABASE_URL || !process.env.LOCAL_PASSWORD);
  const go = (p: string) => page.goto(p);
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const fill = (name: string, s: string) =>
    page.locator('[name="' + name + '"]').fill(s);
  const name = "Test " + crypto.randomUUID(),
    slug = "test-" + crypto.randomUUID();
  await go("/admin/dashboard");
  await expect(page).toHaveURL(/login/);
  await go("/apply/technical-engineer");
  await fill("name", name);
  await fill("mobile", "9000000000");
  await fill("location", "Local");
  await click("Continue");
  await fill("experience", "Test");
  await click("Continue");
  const pdf = await PDFDocument.create();
  pdf.addPage();
  const file = page.locator("[name=resume]");
  await file.setInputFiles({
    name: "bad.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("test"),
  });
  await expect(page.getByText("Choose a PDF up to 3 MB.")).toBeVisible();
  await file.setInputFiles({
    name: "test.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  });
  await click("Continue");
  await page.locator("[name=consent]").check();
  try {
    await click("Submit application");
    const reference = await page
      .locator("strong")
      .innerText({ timeout: 30000 });
    expect(reference).toMatch(/^PE-/);
    await go("/track");
    await fill("reference", reference);
    await fill("mobile", "9000000001");
    await click("Track Application");
    await expect(
      page.getByText("No matching application found."),
    ).toBeVisible();
    await fill("mobile", "9000000000");
    await click("Track Application");
    await expect(page.getByText("Submitted")).toBeVisible();
    await go("/admin/login");
    await fill("email", process.env.LOCAL_EMAIL!);
    await fill("password", process.env.LOCAL_PASSWORD!);
    await click("Sign in");
    await expect(page).toHaveURL(/dashboard/, { timeout: 30000 });
    await page.waitForTimeout(1800);
    await page.screenshot({ path: ".local/dashboard.png" });
    await go("/admin/applications");
    await page.getByLabel("Search applicants").fill(reference);
    const download = page.waitForEvent("download");
    await click("Export CSV");
    expect((await download).suggestedFilename()).toContain("csv");
    await page.getByText(name).click();
    const resume = page.waitForEvent("download");
    await page.getByText("Résumé", { exact: true }).click();
    expect((await resume).suggestedFilename()).toContain("pdf");
    page.on("dialog", (d) => d.accept());
    const submit = async (label: string) => {
      const response = page.waitForResponse(
        (r) => r.url().endsWith("/api") && r.request().method() === "POST",
      );
      await click(label);
      expect((await response).ok()).toBeTruthy();
      await page.waitForTimeout(1200);
    };
    await expect(
      page.getByRole("button", { name: "Update status" }),
    ).toBeEnabled();
    await page.locator("[name=status]").selectOption("Shortlisted");
    await submit("Update status");
    await expect(
      page.getByText(reference, { exact: false }).first(),
    ).toBeVisible();
    await fill("mode", "Phone");
    await fill("place", "Call");
    await fill("date", "2030-05-01T12:00");
    await page.locator("[name=approved]").check();
    await submit("Save interview");
    await expect(page.getByText("Prepare WhatsApp invitation")).toBeVisible();
    await go("/admin/jobs/new");
    for (const [k, v] of Object.entries({
      slug,
      title: slug,
      location: "Local",
      salary: "100",
      experience: "Test",
      responsibilities: "Test",
    }))
      await fill(k, v);
    await page.locator("[name=status]").selectOption("Published");
    await submit("Save vacancy");
    for (const status of ["Closed", "Published"]) {
      await page
        .locator(".job")
        .filter({ hasText: slug })
        .getByText("Edit")
        .click();
      await page.locator("[name=status]").selectOption(status);
      await submit("Save vacancy");
      const res = await page.request.get("/jobs/" + slug);
      expect((await res.text()).includes("WhatsApp enquiry</a>")).toBe(
        status === "Published",
      );
    }
    await click("Logout");
    await expect(page).toHaveURL(/login/);
  } finally {
    const db = new DatabaseSync(".local/portal.db");
    for (const row of db
      .prepare(
        "select id,data,t from records where (t='applications' and json_extract(data,'$.name')=?) or (t='jobs' and json_extract(data,'$.slug')=?)",
      )
      .all(name, slug)) {
      const resume = JSON.parse(String(row.data)).resume;
      if (resume && /^[a-f0-9-]+\.pdf$/.test(resume))
        unlinkSync(".local/" + resume);
      db.prepare("delete from records where id=? and t=?").run(row.id, row.t);
    }
    db.close();
  }
});
