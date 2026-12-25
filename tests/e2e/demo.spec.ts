import { expect, test, type Page } from "@playwright/test";

async function launch(page: Page) {
    await page.goto("/demo/guided");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Launch interactive demo" }).click();
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
}

test("independent visitors retain records and reset only their own workspace", async ({
    browser,
}) => {
    const first = await browser.newContext();
    const second = await browser.newContext();
    try {
        const a = await first.newPage();
        const b = await second.newPage();
        await launch(a);
        await launch(b);
        await a.getByRole("link", { name: "Customers", exact: true }).click();
        await a.getByRole("button", { name: "New customer" }).click();
        await a
            .getByRole("textbox", { name: "Name", exact: true })
            .fill("Sample Browser Customer");
        await a.getByRole("button", { name: "Save", exact: true }).click();
        await expect(
            a.getByRole("link", { name: "Sample Browser Customer" }),
        ).toBeVisible();
        await a.reload();
        await expect(
            a.getByRole("link", { name: "Sample Browser Customer" }),
        ).toBeVisible();
        const url = await a
            .getByRole("link", { name: "Sample Browser Customer" })
            .getAttribute("href");
        await b.goto(url!);
        await expect(
            b.getByRole("heading", { name: "Unable to complete the request" }),
        ).toBeVisible();
        a.once("dialog", (dialog) => dialog.accept());
        await a.getByRole("button", { name: "Reset demo" }).click();
        await expect(
            a.getByRole("heading", { name: "Overview" }),
        ).toBeVisible();
        await a.goto(url!);
        await expect(
            a.getByRole("heading", { name: "Unable to complete the request" }),
        ).toBeVisible();
    } finally {
        await first.close();
        await second.close();
    }
});

test("320 px navigation, Malay and Chinese locales, dark mode, and persona restrictions", async ({
    page,
}) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await launch(page);
    await page.getByLabel("Theme").selectOption("dark");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.getByLabel("Language").selectOption("ms");
    await expect(
        page.getByRole("heading", { name: "Ringkasan" }),
    ).toBeVisible();
    await page.getByLabel("Bahasa", { exact: true }).selectOption("zh-Hans");
    await expect(page.getByRole("heading", { name: "概览" })).toBeVisible();
    await page.getByLabel("语言").selectOption("en");
    await page.getByLabel("Demo role").selectOption("technician-1");
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Customers" })).toHaveCount(0);
    await page.getByRole("link", { name: "Work orders" }).click();
    await expect(
        page.getByRole("heading", { name: "Work orders" }),
    ).toBeVisible();
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
});

test("a technician completes an equipment-free job and downloads a Chinese PDF", async ({
    page,
}) => {
    await launch(page);
    await page.getByRole("link", { name: "Work orders", exact: true }).click();
    await page.getByRole("button", { name: "New work order" }).click();
    await page
        .getByRole("textbox", { name: "Title", exact: true })
        .fill("Browser sample cleaning");
    const site = page.getByRole("combobox", {
        name: "Service site",
        exact: true,
    });
    await site.selectOption({ index: 1 });
    await page
        .getByRole("textbox", { name: "Service category", exact: true })
        .fill("Cleaning");
    await page
        .getByLabel("Scheduled start", { exact: true })
        .fill("2026-12-10T09:00");
    await page.getByRole("checkbox", { name: "Aina Idris" }).check();
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(
        page.getByRole("heading", { name: "Browser sample cleaning" }),
    ).toBeVisible();
    const job = page.url();
    await page.getByLabel("Demo role").selectOption("technician-1");
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
    await page.goto(job);
    await page.getByRole("button", { name: "Start service" }).click();
    await expect(
        page.getByRole("group", { name: "Service checklist" }),
    ).toBeVisible();
    for (const box of await page
        .getByRole("group", { name: "Service checklist" })
        .getByRole("checkbox")
        .all()) {
        await box.check();
    }
    await page
        .getByRole("textbox", { name: "Notes", exact: true })
        .fill("地板清洁已完成。");
    await page
        .getByRole("combobox", { name: "Service evidence", exact: true })
        .selectOption("completion");
    await page.getByRole("button", { name: "Complete service" }).click();
    await expect(
        page.getByRole("heading", { name: "Service report" }),
    ).toBeVisible();
    await page
        .locator("article")
        .getByLabel("Language")
        .selectOption("zh-Hans");
    await page.getByRole("button", { name: "Generate PDF" }).click();
    await expect(async () => {
        await page.getByRole("button", { name: "Refresh reports" }).click();
        await expect(
            page.getByRole("link", { name: "Download PDF" }),
        ).toBeVisible({ timeout: 700 });
    }).toPass({ timeout: 32_000 });
    const response = await page.request.get(
        (await page
            .getByRole("link", { name: "Download PDF" })
            .getAttribute("href"))!,
    );
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toBe("application/pdf");
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
    if (process.env.DEMO_PDF_ARTIFACT)
        await (
            await import("node:fs/promises")
        ).writeFile(process.env.DEMO_PDF_ARTIFACT, await response.body());
});
