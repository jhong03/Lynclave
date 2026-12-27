import { expect, test } from "@playwright/test";
test("project brief validates essentials, preserves answers and opens correct contact drafts", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/contact");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await expect(
        page.locator(".project-progress [aria-current]"),
    ).toContainText("Your enquiry");
    await page
        .getByLabel("Name", { exact: false })
        .first()
        .fill("Sample client");
    await page.locator("#reply").fill("client@example.test");
    await page
        .locator("#problem")
        .fill("Replace our spreadsheets with a shared booking system.");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.locator("#tools").fill("Spreadsheets");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.locator("#type").selectOption("3");
    await page
        .locator("#essential")
        .fill("Staff roles and appointment reminders");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByLabel("Not sure yet", { exact: true }).uncheck();
    await page
        .getByLabel("Budget in RM (optional)", { exact: true })
        .fill("5000");
    await page
        .getByRole("checkbox", { name: "I’d like a discovery call" })
        .check();
    await page
        .getByRole("button", { name: "Review enquiry", exact: true })
        .click();
    const brief = page.locator(".project-editor textarea");
    const original = await brief.inputValue();
    expect(original).toContain("Staff roles");
    expect(original).toContain("5000");
    expect(original).toContain("Booking / operations");
    await brief.fill(original + "\nAdditional client note");
    const mail = page.getByRole("link", {
        name: "Open email draft",
        exact: true,
    });
    const url = new URL((await mail.getAttribute("href"))!);
    expect(url.pathname).toBe("lynclavepg@gmail.com");
    expect(url.searchParams.get("body")).toContain("Additional client note");
    const wa = new URL(
        (await page
            .getByRole("link", { name: "Open WhatsApp draft", exact: true })
            .getAttribute("href"))!,
    );
    expect(wa.pathname).toBe("/60164269621");
    expect(wa.searchParams.get("text")).toContain("Sample client");
    await page.getByRole("button", { name: "Edit answers" }).click();
    await expect(page.locator("#name")).toHaveValue("Sample client");
    await expect(page.locator("#problem")).toHaveValue(
        "Replace our spreadsheets with a shared booking system.",
    );
});
test("public routes, translated navigation and free education fit phones", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 790 });
    await page.goto("/");
    for (const [locale, education] of [
        ["ms", "Pendidikan Percuma"],
        ["zh-Hans", "免费教育"],
        ["en", "Free Education"],
    ]) {
        await page
            .locator(".company-header .svc-preferences select")
            .first()
            .selectOption(locale);
        for (const path of [
            "/education",
            "/services",
            "/products",
            "/contact",
            "/",
        ]) {
            await page
                .locator(
                    '.company-nav a[href="' + (path === "/" ? "" : path) + '"]',
                )
                .count()
                .then(async (count) => {
                    if (path === "/")
                        await page
                            .locator(".company-header .svc-brand")
                            .click();
                    else if (count)
                        await page
                            .locator('.company-nav a[href="' + path + '"]')
                            .click();
                    else await page.goto(path);
                });
            await expect(page.locator("html")).toHaveAttribute("lang", locale);
            expect(
                await page.evaluate(() => document.documentElement.scrollWidth),
            ).toBe(320);
            if (path === "/education") {
                await expect(page.locator("h1")).toHaveText(education);
                await expect(
                    page.locator('a[href="https://omniscale.pages.dev/"]'),
                ).toHaveCount(1);
                await expect(
                    page.locator(
                        'a[href="https://solar-system-sim.jhong03.workers.dev/"]',
                    ),
                ).toHaveCount(1);
                await expect(
                    page.locator(".education-card video").first(),
                ).toHaveJSProperty("duration", 36);
            }
        }
    }
});
test("service availability and approved FAQ stay honest", async ({ page }) => {
    await page.goto("/services");
    await expect(
        page.getByText("Reviewed case by case", { exact: true }),
    ).toHaveCount(4);
    await expect(
        page.getByText("Future availability", { exact: true }),
    ).toHaveCount(1);
    await page.goto("/#faq");
    await expect(page.locator("#faq details")).toHaveCount(11);
    await page
        .getByText("Who owns the completed software?", { exact: true })
        .click();
    await expect(page.locator("#faq")).toContainText("confirmed in writing");
});

test("contact action stays readable and sizing fits both themes", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/services");
    const contact = page.locator(".company-contact-button");
    for (const colorScheme of ["dark", "light"] as const) {
        await page.emulateMedia({ colorScheme });
        for (const width of [2560, 1920, 1366, 1100, 768, 390, 320]) {
            await page.setViewportSize({ width, height: 900 });
            const header = (await page
                .locator(".company-header")
                .boundingBox())!;
            expect(header.x).toBe(0);
            expect(header.width).toBe(width);
            for (const control of await page
                .locator(".company-header a, .company-header select")
                .all()) {
                const bounds = (await control.boundingBox())!;
                expect(bounds.x).toBeGreaterThanOrEqual(0);
                expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
            }
            for (const state of ["normal", "hover", "focus"]) {
                if (state === "normal") await page.mouse.move(0, 899);
                if (state === "hover") await contact.hover();
                if (state === "focus") await contact.focus();
                const ratio = await contact.evaluate((e) => {
                    const s = getComputedStyle(e);
                    const light = (color: string) => {
                        const v = color
                            .match(/[\d.]+/g)!
                            .slice(0, 3)
                            .map(Number)
                            .map((x) => {
                                x /= 255;
                                return x <= 0.04045
                                    ? x / 12.92
                                    : ((x + 0.055) / 1.055) ** 2.4;
                            });
                        return v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722;
                    };
                    const a = light(s.color),
                        b = light(s.backgroundColor);
                    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
                });
                expect(ratio).toBeGreaterThanOrEqual(4.5);
            }
            expect(
                (await contact.boundingBox())!.height,
            ).toBeGreaterThanOrEqual(44);
            expect(
                await page.evaluate(() => document.documentElement.scrollWidth),
            ).toBe(width);
            expect(
                await page
                    .locator(".solutions-intro .solutions-title")
                    .evaluate((e) => parseFloat(getComputedStyle(e).fontSize)),
            ).toBeLessThanOrEqual(56);
        }
    }
});

test("Solutions preserves the scroll story, demos and service catalogue", async ({
    page,
}) => {
    await page.setViewportSize({ width: 1360, height: 850 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/services");
    await expect(page.locator("#lynclave-intro")).toHaveCount(0, {
        timeout: 6000,
    });
    const video = page.locator(".showcase-story-monitor video");
    const nodes = page.locator(".showcase-story-nodes a");
    await nodes.nth(1).click();
    await expect
        .poll(() => video.evaluate((v) => v.currentTime))
        .toBeCloseTo(5, 0);
    await page.mouse.wheel(0, 510);
    await expect
        .poll(() => video.evaluate((v) => v.currentTime))
        .toBeGreaterThan(5.5);
    const forward = await video.evaluate((v) => v.currentTime);
    await page.mouse.wheel(0, -255);
    await expect
        .poll(() => video.evaluate((v) => v.currentTime))
        .toBeLessThan(forward - 0.2);
    await expect(video).toHaveJSProperty("paused", true);
    await page.locator(".showcase-selector button[value=cafe]").click();
    await expect(page.locator(".showcase-player video")).toHaveAttribute(
        "poster",
        "/media/showcase/cafe-poster.webp",
    );
    await expect(page.locator(".showcase-player video")).toHaveJSProperty(
        "duration",
        20,
    );
    await expect(page.locator(".showcase-service-slot")).toHaveCount(6);
    await expect(
        page.locator("#solution-catalog .solutions-group h3"),
    ).toHaveCount(12);
    await expect(page.locator("#process .company-process li")).toHaveCount(4);
});
