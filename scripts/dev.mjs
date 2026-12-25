import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { delimiter, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));

const children = new Set();
const viteUrl = "http://127.0.0.1:5173";
const hotFile = "public/hot";
let ownsVite = false;
let stopping = false;

function stop(exitCode = 0) {
    if (stopping) return;
    stopping = true;
    process.exitCode = exitCode;
    for (const child of children) child.kill();
}

for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => stop());
}
process.on("exit", () => {
    // Windows can terminate Vite before Laravel's Vite plugin removes this file.
    if (!ownsVite) return;
    try {
        if (readFileSync(hotFile, "utf8").trim() === viteUrl) {
            rmSync(hotFile, { force: true });
        }
    } catch (error) {
        if (error.code !== "ENOENT") console.error(error.message);
    }
});

function run(name, command, args, cwd = process.cwd()) {
    const child = spawn(command, args, { cwd, stdio: "inherit" });
    children.add(child);
    child.on("error", (error) => {
        console.error(`${name}: ${error.message}`);
        stop(1);
    });
    child.on("exit", (code, signal) => {
        children.delete(child);
        if (!stopping) {
            if (name === "Vite" && code === 0) {
                stop();
                return;
            }
            console.error(`${name} exited (${signal ?? code}).`);
            stop(code || 1);
        }
    });
}

async function request(url) {
    try {
        return await fetch(url, { signal: AbortSignal.timeout(1500) });
    } catch {
        return null;
    }
}

async function waitFor(url) {
    for (let attempt = 0; attempt < 40 && !stopping; attempt++) {
        const response = await request(url);
        const ready = response?.ok;
        await response?.body?.cancel();
        if (ready) return true;
        await delay(250);
    }
    if (!stopping) throw new Error(`Timed out waiting for ${url}.`);
    return false;
}

function startPortableDatabase(settings) {
    const { DB_CONNECTION, DB_HOST, DB_PORT } = settings;
    const pg = resolve(".local/pgsql/bin");
    const database = resolve(".local/db");
    if (
        process.platform !== "win32" ||
        DB_CONNECTION !== "pgsql" ||
        DB_HOST !== "127.0.0.1" ||
        DB_PORT !== "55432" ||
        !existsSync(resolve(pg, "pg_ctl.exe")) ||
        !existsSync(resolve(database, "PG_VERSION"))
    )
        return;

    const ready = spawnSync(resolve(pg, "pg_isready.exe"), [
        "-q",
        "-h",
        DB_HOST,
        "-p",
        DB_PORT,
    ]);
    if (ready.status === 0) return;
    const start = spawnSync(
        resolve(pg, "pg_ctl.exe"),
        [
            "-D",
            database,
            "-l",
            resolve(".local/postgres.log"),
            "-o",
            `-h ${DB_HOST} -p ${DB_PORT}`,
            "start",
            "-w",
        ],
        { stdio: "inherit" },
    );
    if (start.status !== 0)
        throw new Error("Could not start PostgreSQL. See .local/postgres.log.");
}

async function main() {
    if (!existsSync(".env") || !existsSync("vendor/autoload.php")) {
        throw new Error(
            "Set up .env and run composer install first. See README.md.",
        );
    }
    const settings = {
        ...parseEnv(readFileSync(".env", "utf8")),
        ...process.env,
    };
    const app = new URL(settings.APP_URL ?? "http://127.0.0.1:8784");
    if (
        app.protocol !== "http:" ||
        !["127.0.0.1", "localhost", "[::1]"].includes(app.hostname)
    ) {
        throw new Error(
            "Set APP_URL to a local HTTP address in .env, such as http://127.0.0.1:8784.",
        );
    }
    const portablePhp = resolve(".local/php/php.exe");
    const php =
        process.platform === "win32" && existsSync(portablePhp)
            ? portablePhp
            : "php";
    if (php === portablePhp) {
        const pathKey =
            Object.keys(process.env).find(
                (key) => key.toLowerCase() === "path",
            ) ?? "PATH";
        process.env[pathKey] = [resolve(".local/php"), process.env[pathKey]]
            .filter(Boolean)
            .join(delimiter);
    }
    if (spawnSync(php, ["--version"]).status !== 0) {
        throw new Error("PHP is required. Install PHP or add it to PATH.");
    }

    const existingVite = await request(`${viteUrl}/@vite/client`);
    if (existingVite) {
        await existingVite.body?.cancel();
        throw new Error(
            "Port 5173 is already in use. Close the existing server and run npm run dev again.",
        );
    }

    const existingApp = await request(app.origin);
    if (existingApp) {
        const page = await existingApp.text();
        if (
            !existingApp.ok ||
            !page.includes(settings.APP_NAME ?? "Lynclave Service")
        ) {
            throw new Error(
                `Another server is using ${app.origin}. Set a free port in APP_URL.`,
            );
        }
        console.log(`Using the existing Lynclave server at ${app.origin}.`);
    }

    startPortableDatabase(settings);
    if (!existingApp && !stopping) {
        const router = resolve(
            existsSync("server.php")
                ? "server.php"
                : "vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php",
        );
        run(
            "Laravel",
            php,
            ["-S", `${app.hostname}:${app.port || 80}`, router],
            resolve("public"),
        );
        if (!(await waitFor(`${app.origin}/up`))) return;
        run("Queue", php, [
            "artisan",
            "queue:work",
            "--timeout=45",
            "--sleep=1",
        ]);
        run("Scheduler", php, ["artisan", "schedule:work"]);
    }

    if (stopping) return;
    ownsVite = true;
    run("Vite", process.execPath, [
        "node_modules/vite/bin/vite.js",
        "--host",
        "127.0.0.1",
        "--port",
        "5173",
        "--strictPort",
    ]);
    if ((await waitFor(`${viteUrl}/@vite/client`)) && !stopping) {
        console.log(
            `\nOpen Lynclave at ${app.origin}\nPress Ctrl+C or type q and press Enter to stop the development services.\n`,
        );
    }
}

main().catch((error) => {
    console.error(error.message);
    stop(1);
});
