// node scripts/render-project.mjs <number-meadow|orrery|omniscale> <dist folder>
// Only the supplied local build can load. No third-party API, online imagery
// or personal browser profile is available during recording.
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { access, mkdir, readFile, rename } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const project = process.argv[2];
if (
    !["number-meadow", "orrery", "omniscale"].includes(project) ||
    !process.argv[3]
)
    throw new Error("Pass a project id and its dist directory.");
const meadow = project === "number-meadow";
const orrery = project === "orrery";
const dist = resolve(process.argv[3]);
await access(join(dist, "index.html"));
const output = fileURLToPath(
    new URL("../public/media/showcase/", import.meta.url),
);
await mkdir(output, { recursive: true });
const tmp = join(output, project + "." + process.pid + ".mp4");
const fps = meadow ? 24 : 20;
const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL ?? "msedge",
    args: ["--enable-unsafe-swiftshader"],
});

// Fictional progress opens the relevant level without a child's saved data.
const seedMath = (age) => {
    let rng = 851;
    Math.random = () => ((rng = (rng * 16807) % 2147483647) - 1) / 2147483646;
    const upper = age === 12;
    const progress = Object.fromEntries(
        (upper ? [17, 18, 19, 20, 41] : [4, 5]).map((n) => [
            "math-" + (upper ? "upper" : "mid") + "-" + n,
            { cleared: true, placed: true, best: 0, attempts: 0 },
        ]),
    );
    localStorage.setItem(
        "number-meadow/v1",
        JSON.stringify({ version: 4, state: { age, progress } }),
    );
};

const seedGarden = () => {
    // A fictional saved garden in this fresh recording context only.
    const layout = [
        ["plant-tree", -3, -2.45],
        ["plant-tree", -2, -2.95],
        ["build-cottage", -1.25, -1.68],
        ["plant-tree", 0.2, -2.8],
        ["deco-rainbow", 1.25, -2.35],
        ["build-carousel", 2.5, -1.35],
        ["plant-tree", 3, -2.85],
        ["plant-sunflower", -2.55, -0.5],
        ["plant-sunflower", -2.05, -0.32],
        ["plant-sunflower", -3, -0.12],
        ["deco-stone", -1.25, -0.68],
        ["deco-stone", -0.86, -0.19],
        ["deco-stone", -0.53, 0.43],
        ["plant-mushroom", 2.7, 0.3],
        ["plant-fern", 3, 0.2],
        ["plant-mushroom", 2.4, 0.55],
        ["plant-tulip", -2.8, 1.18],
        ["plant-rose", -2.42, 1.38],
        ["plant-tulip", -2.06, 1.54],
        ["plant-fern", -1.66, 1.75],
        ["deco-bench", 1.8, 1.76],
        ["plant-blossom", 2.55, 1.52],
        ["plant-blossom", 2.33, 1.92],
        ["pet-bunny", -0.78, 1.64],
        ["pet-chick", 0.3, 0.45],
        ["pet-butterfly", 1, -0.65],
    ];
    const garden = layout.map(([itemId, x, z], index) => ({
        key: "sample-" + index,
        itemId,
        x,
        z,
    }));
    const owned = {
        "build-fountain": 1,
        "plant-sunflower": 1,
        "toy-balloon": 1,
        "pet-fox": 1,
    };
    for (const [item] of layout) owned[item] = (owned[item] ?? 0) + 1;
    localStorage.setItem(
        "number-meadow/v1",
        JSON.stringify({
            version: 4,
            state: { age: 4, stars: 18, diamonds: 6, garden, owned },
        }),
    );
};
// Start each cut in a fresh view so loading the next 3D model stays off camera.
const omniInspections = [
    {
        object: "Heart",
        actions: [
            [1.65, "Cutaway"],
            [3.2, "Zoom in for inspection"],
            [4.55, "Zoom in for inspection"],
            [5.9, "Identify Right ventricle"],
        ],
    },
    {
        object: "Blue whale",
        actions: [
            [1.35, "Zoom out for inspection"],
            [2.9, "Identify Horizontal flukes"],
            [4.45, [501, 225], "down"],
            [6.9, [497, 280], "up", 2.4],
        ],
    },
    {
        object: "Sagittarius A*",
        actions: [
            [1.35, "Zoom in for inspection"],
            [2.55, "Identify Shadow silhouette"],
            [4.25, [478, 278], "down"],
            [6.9, [566, 206], "up", 2.6],
        ],
    },
    {
        object: "Milky Way",
        actions: [
            [1.15, "Zoom in for inspection"],
            [1.9, "Zoom in for inspection", "click", 0.5],
            [2.65, "Zoom in for inspection", "click", 0.5],
            [4.25, "Identify Solar neighborhood"],
            [5.8, [459, 252], "down"],
            [7.25, [539, 231], "up", 1.4],
        ],
    },
];

// Orrery's smallBodies.ts gives the perihelion times as Julian dates.
// At one simulated day per second, each eight-second shot spans the event.
const comets = [
    { name: "Halley", perihelion: 2474034.1961175 },
    { name: "NEOWISE", perihelion: 2459034.17889804 },
];

async function capture(
    encoder,
    { garden = false, inspection, comet, age } = {},
) {
    const lesson = meadow && !garden && !age;
    const page = await browser.newPage({
        viewport: { width: 1280, height: 720 },
        serviceWorkers: "block",
    });
    page.setDefaultTimeout(10000);
    await page.route("**/*", async (route) => {
        const url = new URL(route.request().url());
        const path = join(
            dist,
            url.pathname === "/"
                ? "index.html"
                : decodeURIComponent(url.pathname),
        );
        if (
            url.origin !== "http://recording.test" ||
            !path.startsWith(dist + sep)
        )
            return route.abort();
        if (comet && path.endsWith(".js")) {
            // Keep the thin tails visible after downscaling to the mobile player.
            // Only change the projected sprite diameter in the recording context.
            const bundle = await readFile(path, "utf8");
            const shader =
                "gl_PointSize = clamp(size / max(-mv.z, 1.0), 1.0, 26.0);";
            if (
                bundle.includes("float size = uPointScale") &&
                bundle.includes(shader)
            ) {
                const body = bundle.replace(
                    shader,
                    "gl_PointSize = clamp(size / max(-mv.z, 1.0), 4.5, 26.0);",
                );
                return route.fulfill({
                    body,
                    contentType: "application/javascript",
                });
            }
        }
        return route.fulfill({ path });
    });
    const base = comet
        ? new Date((comet.perihelion - 2440587.5 - 4) * 86400000 - 60000)
        : new Date("2026-01-01T00:00:00Z");
    await page.clock.install({ time: base });
    if (age) await page.addInitScript(seedMath, age);
    if (garden) await page.addInitScript(seedGarden);
    if (orrery)
        await page.addInitScript(
            (quality) => {
                localStorage.setItem("orrery.onboarded", "1");
                localStorage.setItem("orrery.quality", JSON.stringify(quality));
            },
            comet ? "high" : "low",
        );
    await page.goto("http://recording.test/", { timeout: 40000 });
    const button = (name) =>
        page
            .getByRole("button", { name, exact: typeof name === "string" })
            .first();
    if (age) {
        await button(age === 12 ? /Big Calculations/ : /Times Tables/).click();
        await button(age === 12 ? /Double brackets/i : /×3/).click();
        await page
            .getByText(age === 12 ? "(2 + 3) × (6 − 1)" : "5 × 3", {
                exact: true,
            })
            .waitFor();
        await page.waitForTimeout(500);
    } else if (garden) {
        await button("My Garden").click();
        await page.locator("canvas").first().waitFor();
        await button("Fountain, 1 to place").waitFor();
        await page.waitForTimeout(2400);
    } else if (orrery) {
        await button("Overview").click();
        await page.waitForTimeout(3100);
        if (comet) {
            await button("Orbits").click();
            await page.keyboard.press("/");
            await page.keyboard.type(comet.name);
            await page.waitForTimeout(350);
            await page.keyboard.press("Enter");
            await page.waitForTimeout(3200);
            await page.getByText(new RegExp(comet.name, "i")).first().waitFor();
            await page.mouse.move(480, 360);
            await page.mouse.wheel(0, -420);
            await page.waitForTimeout(650);
        } else await button("Saturn").waitFor();
    } else if (!meadow) {
        await button(
            "Travel to " + (inspection?.object ?? "Water molecule"),
        ).evaluate((el) => el.click());
        await page.waitForTimeout(4200);
        await button("Inspect focused object").waitFor();
        if (inspection) {
            await button("Inspect focused object").click();
            await page.waitForTimeout(750);
            await button("Zoom in for inspection").waitFor();
            console.log("Inspecting", inspection.object);
        }
    } else {
        await page.getByText("4", { exact: true }).click();
        await button("Skip name").click();
        await button(/Counting,/).waitFor();
    }
    await page.evaluate(() => document.fonts.ready);
    await page.clock.pauseAt(new Date(base.getTime() + 60000));
    if (comet) await button("Now").evaluate((el) => el.click());
    if (lesson)
        await page.evaluate(() => {
            // Repeat the same randomly generated counting question on each capture.
            let seed = 112241;
            Math.random = () =>
                ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
        });
    await page.evaluate(() => {
        const pointer = document.createElement("div");
        pointer.style.cssText =
            "position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;transform-origin:0 0";
        pointer.innerHTML =
            '<svg width="31" height="40" viewBox="-3 -3 35 45" style="filter:drop-shadow(0 2px 2px #16133255)"><path d="M0 0 L1 31 L9 23 L15 36 L22 33 L16 20 L28 20 Z" fill="#251d39" stroke="white" stroke-width="3" stroke-linejoin="round"/></svg>';
        const ring = document.createElement("div");
        ring.style.cssText =
            "position:fixed;top:0;left:0;width:56px;height:56px;border:3px solid #8154b8;border-radius:50%;background:#9667db33;z-index:2147483646;pointer-events:none";
        document.body.append(ring, pointer);
        const starts = new WeakMap();
        window.paintCapture = ({ x, y, age, time }) => {
            for (const anim of document.getAnimations()) {
                if (!starts.has(anim)) {
                    starts.set(anim, time);
                    anim.pause();
                }
                anim.currentTime = time - starts.get(anim);
            }
            pointer.style.transform =
                "translate(" +
                x +
                "px," +
                y +
                "px) scale(" +
                (age < 0.15 ? 1 - 0.22 * Math.sin((Math.PI * age) / 0.15) : 1) +
                ")";
            ring.style.opacity = String(Math.max(0, 1 - age / 0.42));
            ring.style.transform =
                "translate(" +
                (x - 28) +
                "px," +
                (y - 28) +
                "px) scale(" +
                Math.min(1.15, 0.3 + age * 2) +
                ")";
        };
    });
    const actions = age
        ? [[age === 12 ? 6.65 : 4.65, age === 12 ? "25" : "15"]]
        : comet
          ? [
                [1.4, "Close panel"],
                [2.8, "Labels"],
                [4.95, [461, 337], "down"],
                [7.35, [535, 346], "up", 2.35],
            ]
          : inspection
            ? [...inspection.actions]
            : garden
              ? [
                    [2.1, "Fountain, 1 to place"],
                    [3.7, [658, 355]],
                    [6.1, "Fox, 1 to place"],
                    [7.55, [615, 485]],
                    [10, [961, 484], "down"],
                    [13.45, [894, 457], "up", 3.4],
                ]
              : orrery
                ? [
                      [2.3, "Saturn"],
                      [8.2, "×"],
                      [10.2, [614, 342], "down"],
                      [12.62, [875, 425], "up", 2.4],
                      [14.35, "Overview"],
                      [17, "Faster"],
                      [18.25, "Faster"],
                  ]
                : !meadow
                  ? [
                        [2.45, "Inspect focused object"],
                        [5.7, "Zoom in for inspection"],
                        [6.72, "Zoom in for inspection"],
                        [8.55, "Identify Hydrogen site 1"],
                        [11.5, "Return to scale journey"],
                        [13, "Travel to Hydrogen atom"],
                        [16.6, "Inspect focused object"],
                    ]
                  : [
                        [2.15, /Counting,/],
                        [5.25, /Next/],
                        [8.25, /Next/],
                        [10.85, /try it/i],
                        [12.7, "tap to count"],
                        [14, "tap to count"],
                        [15.3, "tap to count"],
                        [17.6, "3"],
                    ];
    let point = { x: 968, y: 460 },
        dest,
        clicked = -1,
        clock = 0;
    const duration =
        age === 8 ? 6 : age || inspection || comet ? 8 : garden ? 16 : 20;
    const celebrateAt = age ? duration - 1.3 : lesson ? 17.6 : Infinity;
    for (let frame = 0; frame < duration * fps; frame++) {
        const t = frame / fps;
        // Let the last confetti burst linger before looping to the topic picker.
        const time = Math.round(
            1000 *
                (t < celebrateAt ? t : celebrateAt + (t - celebrateAt) * 0.38),
        );
        await page.clock.fastForward(time - clock);
        clock = time;
        const [when, name, action, travelTime] = actions[0] ?? [Infinity, null];
        let { x, y } = point;
        const travel = travelTime ?? (when < 12 ? 1 : 0.68);
        if (t >= when - travel) {
            if (!dest) {
                const box = Array.isArray(name)
                    ? { x: name[0], y: name[1], width: 0, height: 0 }
                    : name === "×"
                      ? await page
                            .getByText("×", { exact: true })
                            .first()
                            .boundingBox()
                      : await button(name).boundingBox();
                if (!box || box.y < 0 || box.y + box.height > 720)
                    throw new Error("Control out of frame " + name);
                dest = {
                    x: box.x + box.width * 0.56,
                    y: box.y + box.height * 0.55,
                };
            }
            const progress = Math.min(1, 1 - (when - t) / travel);
            const k = progress * progress * (3 - 2 * progress);
            x += (dest.x - x) * k;
            y +=
                (dest.y - y) * k -
                Math.sin(Math.PI * k) *
                    Math.min(22, Math.abs(dest.x - point.x) * 0.12);
            await page.mouse.move(x, y);
            if (t >= when) {
                if (action === "down") await page.mouse.down();
                else if (action === "up") await page.mouse.up();
                else await page.mouse.click(x, y);
                clicked = t;
                point = dest;
                dest = undefined;
                actions.shift();
                console.log("Clicked", name, "at", t.toFixed(2));
            }
        }
        if (lesson && frame === 12 * fps)
            await page.getByText("How many suns?", { exact: true }).waitFor();
        if (lesson && frame === 18 * fps)
            await page.getByLabel("1 right").waitFor();
        if (garden && frame === 9 * fps) {
            const placed = await page.evaluate(() =>
                JSON.parse(
                    localStorage.getItem("number-meadow/v1"),
                ).state.garden.map((item) => item.itemId),
            );
            if (
                !placed.includes("build-fountain") ||
                !placed.includes("pet-fox")
            )
                throw new Error("Garden placement failed");
        }
        await page.evaluate((args) => window.paintCapture(args), {
            x,
            y,
            age: t - clicked,
            time,
        });
        const image = await page.screenshot({ type: "png", caret: "hide" });
        if (!encoder.stdin.write(image)) await once(encoder.stdin, "drain");
    }

    await page.close();
}
try {
    const encoder = spawn(
        "ffmpeg",
        [
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "image2pipe",
            "-framerate",
            String(fps),
            "-c:v",
            "png",
            "-i",
            "pipe:0",
            "-an",
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "18",
            "-pix_fmt",
            "yuv420p",
            "-g",
            String(fps),
            "-movflags",
            "+faststart",
            tmp,
        ],
        { windowsHide: true, stdio: ["pipe", "inherit", "inherit"] },
    );
    const done = once(encoder, "close");
    try {
        await capture(encoder);
        if (meadow) {
            for (const age of [8, 12]) await capture(encoder, { age });
            await capture(encoder, { garden: true });
        }
        if (orrery)
            for (const comet of comets) await capture(encoder, { comet });
        if (project === "omniscale") {
            for (const inspection of omniInspections)
                await capture(encoder, { inspection });
        }
    } finally {
        encoder.stdin.end();
    }
    if ((await done)[0] !== 0) throw new Error(project + " encoding failed");
    execFileSync(
        "ffmpeg",
        [
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-ss",
            meadow ? "44" : orrery ? "6.6" : "40.2",
            "-i",
            tmp,
            "-frames:v",
            "1",
            "-c:v",
            "libwebp",
            "-quality",
            "92",
            join(output, project + (meadow ? ".webp" : "-poster.webp")),
        ],
        { windowsHide: true },
    );
    await rename(tmp, join(output, project + ".mp4"));
} finally {
    await browser.close();
}
