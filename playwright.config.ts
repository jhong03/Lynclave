import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./tests/e2e",
    workers: 1,
    timeout: 45_000,
    use: {
        baseURL: process.env.DEMO_TEST_URL ?? "http://127.0.0.1:8784",
        channel: process.env.PLAYWRIGHT_CHANNEL ?? "msedge",
        trace: "retain-on-failure",
    },
});
