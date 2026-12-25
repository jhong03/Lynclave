import { expect, test } from "@playwright/test";

test("Trace hands the loading mark to the header on desktop and after a mobile refresh", async ({
    page,
}) => {
    await page.emulateMedia({
        reducedMotion: "no-preference",
        colorScheme: "dark",
    });
    await page.setViewportSize({ width: 1440, height: 870 });
    await page.goto("/", { waitUntil: "commit" });
    let previousRoute;
    for (const mobile of [false, true]) {
        if (mobile) {
            await page.setViewportSize({ width: 390, height: 844 });
            await page.emulateMedia({ colorScheme: "light" });
            await page.locator("#process").scrollIntoViewIfNeeded();
            await expect
                .poll(() =>
                    page.evaluate(
                        () => history.state?.documentScrollPosition?.top,
                    ),
                )
                .toBeGreaterThan(0);
            await page.reload({ waitUntil: "commit" });
        }
        const intro = page.locator("#lynclave-intro");
        await expect(intro).toBeVisible();
        await page.mouse.move(20, 20);
        await page.keyboard.press("Shift");
        await expect(page.locator("#motion-review")).toHaveCount(0);

        // Record frames in the browser so test-runner latency cannot skip
        // the short interval where the two marks share the same position.
        const { flight, route } = await intro.evaluate(
            (el) =>
                new Promise<{
                    flight: { x: number; y: number; width: number }[];
                    route: string | undefined;
                }>((resolve) => {
                    const logo = el.querySelector("img")!;
                    const frames: {
                        x: number;
                        y: number;
                        width: number;
                    }[] = [];
                    function sample() {
                        if (!el.isConnected)
                            return resolve({
                                flight: frames,
                                route: el.dataset.trace,
                            });
                        if (
                            el.dataset.progress === "ready" &&
                            el.querySelector("canvas")
                        ) {
                            const { x, y, width } =
                                logo.getBoundingClientRect();
                            frames.push({
                                x: x + width / 2,
                                y: y + width / 2,
                                width,
                            });
                        }
                        requestAnimationFrame(sample);
                    }
                    sample();
                }),
        );
        expect(route).toMatch(/^[HDV]{3,5}$/);
        expect(route).not.toBe(previousRoute);
        previousRoute = route;
        expect(flight.length).toBeGreaterThan(2);
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
        const target = page.locator(".company-header .svc-brand img");
        await expect(target).toBeVisible();
        const box = (await target.boundingBox())!;
        const last = flight[flight.length - 1];
        expect(Math.abs(last.x - box.x - box.width / 2)).toBeLessThan(2);
        expect(Math.abs(last.y - box.y - box.height / 2)).toBeLessThan(2);
        expect(Math.abs(last.width - box.width)).toBeLessThan(2);
        if (mobile) expect(flight[0].y - last.y).toBeGreaterThan(50);
        else expect(flight[0].x - last.x).toBeGreaterThan(100);
        await expect(page.locator("html")).not.toHaveClass(/motion-busy/);
        await expect(page.locator(".identity-copy")).toHaveCSS("opacity", "1");
    }
});

test("a fresh link opens its section, then refresh returns to Trace", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/?industry=cafe#workflows");
    await expect(page.locator("#workflows")).toBeInViewport();
    await expect(page.locator("#lynclave-intro")).toHaveCount(0);
    await expect(page.locator("#workflows")).toBeInViewport();
    await page.reload({ waitUntil: "commit" });
    await expect(page.locator("#lynclave-intro canvas")).toBeAttached();
    await expect(page.locator("#lynclave-intro")).toHaveCount(0);
    await expect(page).toHaveURL("/?industry=cafe");
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(
        page.locator(".company-header .svc-brand img"),
    ).toBeInViewport();
});

test("refresh also starts at the top with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#process");
    await expect(page.locator("#process")).toBeInViewport();
    await page.reload();
    await expect(page.locator("#lynclave-intro")).toHaveCount(0);
    await expect(
        page.locator(".company-header .svc-brand img"),
    ).toBeInViewport();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("both wave ribbons move gently and pause offscreen or with reduced motion", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const wave = page.locator(".header-wave");
    await expect(wave.locator("animate")).toHaveCount(104);
    await expect(page.locator("#lynclave-intro")).toHaveCount(0);
    const paused = () =>
        wave.evaluate((el) => (el as SVGSVGElement).animationsPaused());
    const heights = () =>
        wave.evaluate((el) =>
            [...el.querySelectorAll("g[stroke] path:first-child")].map(
                (path) => (path as SVGPathElement).getPointAtLength(370).y,
            ),
        );
    const first = await heights();
    expect(first).toHaveLength(2);
    await expect
        .poll(async () =>
            (await heights()).every((y, i) => Math.abs(y - first[i]) > 0.1),
        )
        .toBe(true);
    await page.locator("#process").scrollIntoViewIfNeeded();
    await expect.poll(paused).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(paused).toBe(false);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(paused).toBe(true);
});
