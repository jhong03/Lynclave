import { expect, test } from "@playwright/test";

test("company sections, dedicated pages and consultation draft work without a demo workspace", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("Intelligence, Engineered.");
    await expect(page.locator("#process li")).toHaveCount(4);
    await expect(page.locator("#tools #lynclave-service")).toHaveCount(0);
    const engine = page.locator("#dashboard-engine");
    const labs = page.locator("#labs");
    await expect(labs).toHaveCount(1);
    await expect(labs.locator("li")).toHaveCount(5);
    const desktop = await engine.boundingBox();
    const side = await labs.boundingBox();
    expect(side!.y).toBeCloseTo(desktop!.y, 0);
    expect(side!.x).toBeGreaterThanOrEqual(desktop!.x + desktop!.width);
    await page.setViewportSize({ width: 390, height: 844 });
    const mobile = await engine.boundingBox();
    expect((await labs.boundingBox())!.y).toBeGreaterThanOrEqual(
        mobile!.y + mobile!.height,
    );
    const cafeLink = page.locator('#labs a[href*="industry=cafe"]');
    await expect(cafeLink).toHaveCount(0);
    await expect(
        page.locator('.showcase-selector [value="cafe"]'),
    ).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 800 });
    const question = page.locator("#faq details").first();
    await question.locator("summary").click();
    await expect(question.locator("p")).toBeVisible();
    const nav = page.locator(".company-nav");
    await nav.locator('[href="/services"]').click();
    await expect(page.locator(".solutions-group h3")).toHaveCount(12);
    await nav.locator('[href="/products"]').click();
    await expect(page.locator("#labs li")).toHaveCount(5);
    await expect(page.locator("#lynclave-service")).toBeVisible();
    await expect(page.locator("#lynclave-service a")).toHaveAttribute(
        "href",
        "/?industry=service#workflows",
    );
    await expect(cafeLink).toHaveCount(0);
    await nav.locator('[href="/contact"]').click();
    await page.locator("#name").fill("Sample client");
    await page.locator("#reply").fill("client@example.test");
    await page.locator("#problem").fill("Combine the two booking sheets.");
    for (let i = 0; i < 3; i++)
        await page
            .getByRole("button", { name: "Continue", exact: true })
            .click();
    await page
        .getByRole("button", { name: "Review enquiry", exact: true })
        .click();
    await expect(page.locator(".project-editor textarea")).toHaveValue(
        /Combine the two booking sheets/,
    );
    await page.getByRole("button", { name: "Edit answers" }).click();
    await expect(page.locator("#problem")).toHaveValue(
        "Combine the two booking sheets.",
    );
});

test("all public pages preserve language and fit a small phone", async ({
    page,
}) => {
    await page.setViewportSize({ width: 320, height: 790 });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.goto("/");
    for (const [lang, hero] of [
        ["ms", "Kecerdasan"],
        ["zh-Hans", "智能科技"],
        ["en", "Intelligence"],
    ]) {
        await page
            .locator(".company-header .svc-preferences select")
            .first()
            .selectOption(lang);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.locator("h1")).toContainText(hero);
        for (const path of ["/services", "/products", "/contact", "/"]) {
            await page
                .locator('.company-header a[href="' + path + '"]')
                .click();
            await expect(page).toHaveURL(path);
            await expect(page.locator("html")).toHaveAttribute("lang", lang);
            await expect(page.locator("main h1")).toBeVisible();
            await expect
                .poll(() =>
                    page.evaluate(() => document.documentElement.scrollWidth),
                )
                .toBe(320);
        }
    }
});

test("the process line fills and rewinds in both orientations", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/#labs");
    const steps = page.locator("#process li");
    await expect(steps).toHaveCount(4);
    for (const width of [1360, 390]) {
        await page.setViewportSize({ width, height: 800 });
        const vertical = width < 900;
        const move = (y: number) =>
            steps.first().evaluate(
                (el, y) =>
                    window.scrollBy({
                        top: el.getBoundingClientRect().top - y,
                        behavior: "instant",
                    }),
                y,
            );
        const fill = (index: number) =>
            steps.nth(index).evaluate((el, vertical) => {
                const matrix = new DOMMatrix(
                    getComputedStyle(el, "::after").transform,
                );
                return vertical ? matrix.m22 : matrix.m11;
            }, vertical);
        await move(620);
        await expect.poll(() => fill(0)).toBe(0);
        await move(vertical ? 440 : 505);
        await expect
            .poll(async () => {
                const amount = await fill(0);
                return amount > 0.1 && amount < 0.9;
            })
            .toBe(true);
        await expect.poll(() => fill(1)).toBe(0);
        await move(vertical ? -130 : 110);
        await expect.poll(() => fill(2)).toBe(1);
        await expect(steps.last().locator("h3")).toHaveCSS("opacity", "1");
        await move(620);
        await expect.poll(() => fill(0)).toBe(0);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(steps.first().locator("span")).toHaveCSS(
        "animation-name",
        "none",
    );
    await expect(steps.last().locator("p")).toHaveCSS("opacity", "1");
});

test("wide layouts use both sides of the viewport and keep demo controls in view", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    for (const [width, height] of [
        [1897, 942],
        [2560, 1080],
        [1366, 768],
    ]) {
        await page.setViewportSize({ width, height });
        const sections = page.locator(
            ".company-header, .showcase-main, .engine-feature, #process, #about, .company-footer",
        );
        await expect(sections).toHaveCount(6);
        const video = await page
            .locator("#dashboard-engine video")
            .boundingBox();
        const labs = await page.locator("#labs").boundingBox();
        expect(video!.width).toBeLessThan(width * 0.5);
        expect(labs!.width).toBeGreaterThan(width * 0.4);
        expect(labs!.x).toBeGreaterThan(video!.x + video!.width);
        for (const section of await sections.all()) {
            const bounds = await section.boundingBox();
            expect(bounds!.width).toBeGreaterThan(width * 0.9);
            if (
                await section.evaluate((el) =>
                    el.classList.contains("company-header"),
                )
            ) {
                expect(bounds!.x).toBe(0);
                expect(bounds!.width).toBe(width);
            } else {
                expect(bounds!.x).toBeGreaterThan(0);
                expect(bounds!.x + bounds!.width).toBeLessThan(width);
            }
        }
        await page
            .locator("#workflows")
            .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
        await expect(page.locator(".showcase-screen")).toBeInViewport({
            ratio: 1,
        });
        await expect(page.locator(".showcase-controls")).toBeInViewport({
            ratio: 1,
        });
        await expect(page.locator(".showcase-stages")).toBeInViewport({
            ratio: 1,
        });
        expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(width);
    }
    const stage = page.locator(".showcase-stages button").last();
    await stage.click();
    await expect(stage).toHaveAttribute("aria-current", "step");
});
