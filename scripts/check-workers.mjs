import { preview } from "vite";
import { spawn } from "node:child_process";
const server = await preview({
    configFile: false,
    appType: "mpa",
    preview: { host: "127.0.0.1", port: 4299, strictPort: true },
});
try {
    const child = spawn(
        process.execPath,
        [
            "node_modules/@playwright/test/cli.js",
            "test",
            "phase11.spec.ts",
            "intro-refresh.spec.ts",
            "--output=.local/phase11-e2e",
        ],
        {
            stdio: "inherit",
            env: { ...process.env, DEMO_TEST_URL: "http://127.0.0.1:4299" },
            windowsHide: true,
        },
    );
    process.exitCode = await new Promise((resolve, reject) => {
        child.on("error", reject);
        child.on("exit", (code) => resolve(code ?? 1));
    });
} finally {
    await server.close();
}
