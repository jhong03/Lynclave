import { chromium } from "playwright";
import { performance } from "node:perf_hooks";

const baseURL = process.env.DEMO_TEST_URL ?? "http://127.0.0.1:8784";
const samples = Number(process.env.DEMO_MEASURE_SAMPLES ?? 5);
if (!Number.isInteger(samples) || samples < 1 || samples > 10) {
    throw new Error("Set DEMO_MEASURE_SAMPLES to an integer from 1 to 10.");
}

const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL ?? "msedge",
});
const durations = {
    provision: [],
    dashboard: [],
    customer_list: [],
    persona: [],
    reset: [],
};
const measure = async (operation, action) => {
    const start = performance.now();
    await action();
    durations[operation].push(Math.round(performance.now() - start));
};

try {
    for (let i = 0; i < samples; i++) {
        const context = await browser.newContext({ baseURL });
        try {
            const page = await context.newPage();
            await page.goto("/demo/guided");
            await page.getByRole("checkbox").check();
            await measure("provision", async () => {
                await page
                    .getByRole("button", { name: "Launch interactive demo" })
                    .click();
                await page.getByRole("heading", { name: "Overview" }).waitFor();
            });
            await measure("dashboard", async () => {
                const response = await context.request.get("/demo/work");
                if (!response.ok() || !response.url().endsWith("/demo/work"))
                    throw new Error("Dashboard request failed.");
            });
            await measure("customer_list", async () => {
                const response = await context.request.get(
                    "/demo/work/customers",
                );
                if (!response.ok() || !response.url().endsWith("/customers"))
                    throw new Error("Customer request failed.");
            });
            await measure("persona", async () => {
                await page
                    .getByRole("combobox", { name: "Demo role" })
                    .selectOption("technician-1");
                await page
                    .getByRole("link", { name: "Customers", exact: true })
                    .waitFor({ state: "detached" });
            });
            await measure("reset", async () => {
                page.once("dialog", (dialog) => dialog.accept());
                await page.getByRole("button", { name: "Reset demo" }).click();
                await page
                    .getByRole("link", { name: "Customers", exact: true })
                    .waitFor();
            });
            if (i === 0 && process.env.DEMO_SCREENSHOT) {
                await page.screenshot({
                    path: process.env.DEMO_SCREENSHOT,
                    fullPage: true,
                });
            }
            await page.getByRole("button", { name: "Exit demo" }).click();
            await page.waitForURL(new URL("/", baseURL).href);
        } finally {
            await context.close();
        }
    }
} finally {
    await browser.close();
}

for (const [operation, values] of Object.entries(durations)) {
    const sorted = values.toSorted((a, b) => a - b);
    console.log(
        JSON.stringify({
            operation,
            samples: values,
            p95_ms: sorted[Math.ceil(sorted.length * 0.95) - 1],
        }),
    );
}
