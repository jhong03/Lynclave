import { test, expect } from "@playwright/test";
for (const path of ["/", "/services", "/products", "/education", "/contact"]) {
    test("intro and tracing repeat on refresh of " + path, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await page.addInitScript(() => {
            const events = { shown: false, traced: false };
            Object.assign(window, { introAudit: events });
            new MutationObserver(() => {
                const intro = document.getElementById("lynclave-intro");
                if (intro && !intro.hidden) events.shown = true;
                if (
                    document.querySelector(".motion-veil") &&
                    document.documentElement.classList.contains("motion-busy")
                )
                    events.traced = true;
            }).observe(document, {
                subtree: true,
                childList: true,
                attributes: true,
                attributeFilter: ["hidden", "class"],
            });
        });
        await page.goto(path);
        for (let round = 0; round < 2; round++) {
            await page.waitForFunction(() => {
                const s = (
                    window as unknown as {
                        introAudit: { shown: boolean; traced: boolean };
                    }
                ).introAudit;
                return s.shown && s.traced;
            });
            await expect(page.locator("#lynclave-intro")).toHaveCount(0, {
                timeout: 6000,
            });
            if (round === 0) {
                await page.evaluate(() =>
                    window.scrollTo(0, document.body.scrollHeight),
                );
                await page.reload();
            }
        }
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
    });
}
test("slow logo loading still shows the intro and trace", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.route("**/brand/lynclave-lynx.webp", async (route) => {
        await new Promise((r) => setTimeout(r, 900));
        await route.continue();
    });
    await page.goto("/contact");
    await expect(page.locator("#lynclave-intro")).toBeVisible();
    await expect(page.locator(".motion-veil")).toHaveCount(1, {
        timeout: 6000,
    });
    await expect(page.locator("#lynclave-intro")).toHaveCount(0, {
        timeout: 6000,
    });
});
