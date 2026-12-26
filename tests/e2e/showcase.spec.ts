import { expect, test } from "@playwright/test";

test("service cards fall, rebound and rewind with the scroll position", async ({
    page,
}) => {
    await page.setViewportSize({ width: 1360, height: 800 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const slots = page.locator(".showcase-service-slot");
    const cards = slots.locator(".showcase-service-card");
    await expect(cards).toHaveCount(6);

    const scrollToEntry = (pixels: number) =>
        slots.first().evaluate((slot, pixels) => {
            window.scrollBy({
                top: slot.getBoundingClientRect().top - innerHeight + pixels,
                behavior: "instant",
            });
        }, pixels);
    const y = () =>
        cards
            .first()
            .evaluate(
                (card) => new DOMMatrix(getComputedStyle(card).transform).m42,
            );
    const opacity = (index: number) =>
        cards
            .nth(index)
            .evaluate((card) => Number(getComputedStyle(card).opacity));

    await scrollToEntry(180);
    await expect.poll(() => opacity(0)).toBe(0);
    await scrollToEntry(295);
    await expect.poll(() => opacity(0)).toBeGreaterThan(0.5);
    await expect.poll(() => opacity(2)).toBeLessThan(0.1);
    await expect.poll(y).toBeLessThan(-25);
    await scrollToEntry(350);
    await expect.poll(y).toBeGreaterThan(0);
    await scrollToEntry(395);
    await expect.poll(y).toBeLessThan(-10);
    await scrollToEntry(920);
    await expect.poll(() => opacity(5)).toBe(1);
    await expect.poll(y).toBe(0);
    await scrollToEntry(295);
    await expect.poll(y).toBeLessThan(-25);
    await expect.poll(() => opacity(5)).toBe(0);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(cards.last()).toHaveCSS("opacity", "1");
    await expect(cards.first()).toHaveCSS("transform", "none");
});

test("the circuit glow follows the pointer without blocking navigation", async ({
    page,
}) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const glow = page.locator("lynclave-circuit canvas").last();
    await expect(glow).toHaveCSS("pointer-events", "none");
    await expect(glow).toHaveCSS("opacity", "0.85");
    const illuminated = (x: number) =>
        glow.evaluate((canvas: HTMLCanvasElement, x) => {
            const scale = canvas.width / innerWidth;
            const ctx = canvas.getContext("2d")!;
            return ctx.getImageData(x * scale, 320 * scale, 1, 1).data[3] > 10;
        }, x);
    await page.mouse.move(200, 320);
    await expect.poll(() => illuminated(200)).toBe(true);
    await page.mouse.move(1000, 320);
    await expect.poll(() => illuminated(1000)).toBe(true);
    await expect.poll(() => illuminated(200)).toBe(false);
    await page
        .locator(".showcase-story-hero")
        .getByRole("link", { name: "Watch workflows" })
        .click();
    await expect(page).toHaveURL(/#workflows$/);
    expect(errors).toEqual([]);
});

test("scrolling scrubs within work-order chapters in both directions", async ({
    page,
}) => {
    await page.setViewportSize({ width: 1360, height: 850 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const nodes = page.locator(".showcase-story-nodes a");
    const video = page.locator(".showcase-story-monitor video");
    const time = () => video.evaluate((element) => element.currentTime);
    await expect(video).toHaveAttribute(
        "poster",
        "/media/showcase/work-order-poster.webp",
    );

    await page.getByRole("link", { name: "Follow a work order" }).click();
    await expect(nodes.first()).toHaveAttribute("aria-current", "step");
    await expect.poll(time).toBeLessThan(0.1);

    await nodes.nth(1).click();
    await expect(nodes.nth(1)).toHaveAttribute("aria-current", "step");
    await expect.poll(time).toBeGreaterThan(4.9);
    await expect.poll(time).toBeLessThan(5.15);
    // At 850px tall, a 510px scroll advances one second of the recording.
    await page.mouse.wheel(0, 510);
    await expect.poll(time).toBeCloseTo(6, 1);
    await expect(nodes.nth(1)).toHaveAttribute("aria-current", "step");
    await page.mouse.wheel(0, -255);
    await expect.poll(time).toBeCloseTo(5.5, 1);
    await expect(video).toHaveJSProperty("paused", true);

    for (const [index, seconds] of [
        [0, 0],
        [2, 10],
        [3, 15],
    ]) {
        await nodes.nth(index).click();
        await expect(nodes.nth(index)).toHaveAttribute("aria-current", "step");
        await expect.poll(time).toBeCloseTo(seconds, 0);
    }

    await page.mouse.wheel(0, 2570);
    const next = page.getByRole("link", { name: "Explore industry workflows" });
    await expect(next).toBeVisible();
    await expect(video).toBeInViewport({ ratio: 1 });
    await expect.poll(time).toBeGreaterThan(19.9);
    await expect(video).toHaveJSProperty("seeking", false);
    await page.mouse.wheel(0, -625);
    await expect(next).toBeHidden();
    await expect.poll(time).toBeLessThan(19);
});

test("scrolling checks an item on the recorded work order and rewinds it", async ({
    page,
}) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/#work-order-step-3");
    const video = page.locator(".showcase-story-monitor video");
    const firstItemChecked = () =>
        video.evaluate((clip) => {
            if (clip.seeking || clip.readyState < 2) return null;
            // Sample the blue fill of the first checkbox in the 1024 x 576 recording.
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d")!;
            context.drawImage(clip, 51, 278, 14, 14, 0, 0, 14, 14);
            const pixels = context.getImageData(0, 0, 14, 14).data;
            let filled = 0;
            for (let offset = 0; offset < pixels.length; offset += 4) {
                if (pixels[offset + 2] - pixels[offset] > 80) filled++;
            }
            return filled > 60;
        });
    await expect
        .poll(() => video.evaluate((clip) => clip.currentTime))
        .toBeCloseTo(10, 0);
    await expect.poll(firstItemChecked).toBe(false);
    await page.mouse.move(180, 300);
    await page.mouse.wheel(0, 270);
    await expect.poll(firstItemChecked).toBe(true);
    await page.mouse.wheel(0, -270);
    await expect.poll(firstItemChecked).toBe(false);
});

test("the public showcase links to the tools lineup without a timed workspace", async ({
    page,
}) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const demoRequests: string[] = [];
    page.on("request", (request) => {
        if (new URL(request.url()).pathname.startsWith("/demo/")) {
            demoRequests.push(request.url());
        }
    });

    await page.goto("/");
    await expect(
        page.getByRole("heading", { name: "See our software in action." }),
    ).toBeVisible();
    await expect(
        page.getByRole("button", { name: "Play", exact: true }),
    ).toBeVisible();
    await expect
        .poll(() =>
            page
                .locator(".showcase-player video")
                .evaluate((video) => video.readyState),
        )
        .toBeGreaterThan(0);

    const schedule = page.getByRole("button", { name: "Schedule and assign" });
    await schedule.click();
    await expect(schedule).toHaveAttribute("aria-current", "step");
    await expect
        .poll(() =>
            page
                .locator(".showcase-player video")
                .evaluate((video) => video.currentTime),
        )
        .toBeCloseTo(5);
    const cafe = page.getByRole("button", { name: /retail/i });
    await cafe.click();
    await expect(cafe).toHaveAttribute("aria-pressed", "true");

    await page
        .locator(".showcase-player")
        .getByLabel("Subtitles")
        .selectOption("zh-Hans");
    await page.getByRole("button", { name: "Beauty & leisure" }).click();
    await page.getByRole("button", { name: "Update the schedule" }).click();
    await expect(
        page.getByText("日程已更新，新顾客的预约已排定。"),
    ).toBeVisible();

    for (const [name, heading] of [
        ["Education & training", "Orrery · The solar system in 3D"],
        ["Hotels & tourism", "From guest request to room ready"],
        ["Logistics & delivery", "From dispatch to proof of delivery"],
        ["Manufacturing", "From line issue to shift handover"],
    ]) {
        const industry = page.getByRole("button", { name, exact: true });
        await industry.click();
        await expect(industry).toHaveAttribute("aria-pressed", "true");
        await expect(
            page.getByRole("heading", { name: heading }),
        ).toBeVisible();
    }

    await page.getByRole("link", { name: "Explore services" }).click();
    await expect(page).toHaveURL(/#services$/);
    const services = page.getByRole("region", {
        name: "What Lynclave can build",
    });
    await expect(services.getByRole("heading", { level: 3 })).toHaveCount(6);
    await expect(
        services.getByRole("heading", { name: "AI assistants" }),
    ).toBeVisible();

    await expect(
        page.locator('#try-workflow, [href="#try-workflow"]'),
    ).toHaveCount(0);
    await page.getByRole("link", { name: "Explore tools" }).click();
    await expect(page).toHaveURL(/#tools$/);
    const tools = page.getByRole("region", { name: "Lynclave Tools" });
    await expect(
        tools.getByRole("heading", { name: "Dashboard Engine" }),
    ).toBeVisible();
    await expect(tools.getByRole("listitem")).toHaveCount(5);
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    expect(demoRequests).toEqual([]);
});

test("the consumer trailer loads near Tools with sound and caption controls", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const requests: string[] = [];
    page.on("request", (request) => {
        if (request.url().endsWith("/dashboard-engine.mp4"))
            requests.push(request.url());
    });
    await page.goto("/");
    const tools = page.locator("#dashboard-engine");
    const trailer = tools.locator("video");
    await expect(tools.getByText("Business edition · Planned")).toHaveCount(1);
    await expect(trailer).toBeAttached();
    expect(requests).toHaveLength(0);
    await page.getByRole("link", { name: "Explore tools" }).click();
    await expect(trailer).toHaveJSProperty("paused", false);
    await expect(trailer).toHaveJSProperty("muted", true);
    await expect(trailer).toHaveJSProperty("loop", true);
    await expect
        .poll(() => trailer.evaluate((v) => v.duration))
        .toBeCloseTo(45);
    await trailer.evaluate((video) => {
        video.pause();
    });
    const activeCue = () =>
        trailer.evaluate((v) => {
            const track = Array.from(v.textTracks).find(
                (t) => t.mode === "showing",
            );
            return (track?.activeCues?.[0] as VTTCue | undefined)?.text;
        });
    for (const [language, usage, storage] of [
        ["en", "CPU usage is 34%, memory is 58%,", "and you have 530 GB free."],
        [
            "ms",
            "Penggunaan CPU 34%, memori 58%.",
            "Baki ruang storan ialah 530 GB.",
        ],
        [
            "zh-Hans",
            "CPU 使用率为 34%，内存使用率为 58%。",
            "剩余可用空间为 530 GB。",
        ],
    ]) {
        await tools.getByLabel("Subtitles").selectOption(language);
        await trailer.evaluate((video) => {
            video.currentTime = 11.8;
        });
        await expect.poll(activeCue).toBe(usage);
        await trailer.evaluate((video) => {
            video.currentTime = 16;
        });
        await expect.poll(activeCue).toBe(storage);
    }
    const highlights = tools
        .getByRole("group", { name: "Trailer highlights" })
        .getByRole("button");
    await expect(highlights).toHaveCount(3);
    await expect(highlights.first()).toHaveAttribute("aria-current", "time");
    for (const [i, start] of [5.5, 21, 32.25].entries()) {
        await highlights.nth(i).click();
        await expect(trailer).toHaveJSProperty("paused", false);
        await expect(highlights.nth(i)).toHaveAttribute("aria-current", "time");
        await expect
            .poll(() => trailer.evaluate((v) => v.currentTime))
            .toBeGreaterThanOrEqual(start);
        await expect(trailer).toHaveJSProperty("muted", true);
    }
    await tools.getByRole("button", { name: "Replay with sound" }).click();
    await expect(tools.locator(".product-chapters [aria-current]")).toHaveCount(
        0,
    );
    await expect(trailer).toHaveJSProperty("muted", false);
    await expect(trailer).toHaveJSProperty("paused", false);
    await expect
        .poll(() => trailer.evaluate((v) => v.currentTime))
        .toBeLessThan(3);
    await page.locator("#workflows").scrollIntoViewIfNeeded();
    await expect(trailer).toHaveJSProperty("paused", true);
});

test("every industry has a seekable looping video", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const industries = page.getByRole("form", { name: "Industry workflows" });
    const video = page.locator(".showcase-player video");
    const chapters = page.locator(".showcase-stages");

    for (const industry of await industries.getByRole("button").all()) {
        const id = await industry.getAttribute("value");
        await industry.click();
        const clip =
            id === "service"
                ? "work-order"
                : id === "education"
                  ? "orrery"
                  : id;
        await expect(video).toHaveAttribute(
            "poster",
            `/media/showcase/${clip}-poster.webp`,
        );
        await expect
            .poll(() => video.evaluate((element) => element.duration))
            .toBeCloseTo(id === "education" ? 36 : 20);
        await expect(video).toHaveJSProperty("loop", true);
        const lastChapter = chapters.getByRole("button").last();
        await lastChapter.click();
        await expect
            .poll(() => video.evaluate((element) => element.currentTime))
            .toBeCloseTo(id === "education" ? 28 : 15);
        await expect(lastChapter).toHaveAttribute("aria-current", "step");
    }

    await page
        .locator(".showcase-player")
        .getByLabel("Subtitles")
        .selectOption("ms");
    await expect(page.locator(".showcase-caption")).toHaveAttribute(
        "lang",
        "ms",
    );
    await video.evaluate((element) => {
        element.currentTime = 19.8;
    });
    await page.getByRole("button", { name: "Play", exact: true }).click();
    await expect
        .poll(() => video.evaluate((element) => element.currentTime))
        .toBeLessThan(3);
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    await expect(video).toHaveJSProperty("paused", true);
});

test("Both science demos are visible before selecting an industry", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const group = page.getByRole("group", { name: "Education projects" });
    const player = page.locator(".showcase-player");
    for (const name of ["OmniScale", "Orrery"]) {
        const link = page.getByRole("link", { name, exact: true });
        await expect(link).toBeVisible();
        await expect(group.getByRole("button", { name })).toBeVisible();
    }
    const omni = page.getByRole("link", { name: "OmniScale", exact: true });
    const href = await omni.getAttribute("href");
    await omni.click();
    await expect(player.getByRole("heading")).toContainText("OmniScale");
    await expect(player.locator("video")).toBeInViewport();
    await page.getByRole("link", { name: "Orrery", exact: true }).click();
    await expect(player.getByRole("heading")).toContainText("Orrery");
    await expect(player.locator("video")).toBeInViewport();
    await page.goto(href!);
    await expect(
        group.getByRole("button", { name: "OmniScale" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(player.getByRole("heading")).toContainText("OmniScale");
});

test("Orrery and OmniScale are free education projects separate from products", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?industry=education#workflows");
    const player = page.locator(".showcase-player");
    await expect(
        page.getByRole("heading", { name: "Free Education Projects" }),
    ).toBeVisible();
    const link = player.getByRole("link", { name: "Open Orrery for free" });
    await expect(link).toHaveAttribute(
        "href",
        "https://solar-system-sim.jhong03.workers.dev/",
    );
    await expect(player.getByText("CC BY 4.0")).toBeVisible();
    await expect(player.getByText(/Number Meadow|course enquiry/)).toHaveCount(
        0,
    );
    const clip = player.locator("video");
    for (const project of ["Orrery", "OmniScale", "Orrery"]) {
        const pick = page.getByRole("button", { name: project, exact: true });
        await pick.click();
        await expect(player.getByText("Explore for free")).toBeVisible();
        await expect(pick).toHaveAttribute("aria-pressed", "true");
        await expect(clip).toHaveAttribute(
            "poster",
            "/media/showcase/" + project.toLowerCase() + "-poster.webp",
        );
        const poster = await page.request.get(
            (await clip.getAttribute("poster"))!,
        );
        expect(poster.ok()).toBe(true);
        await expect(clip).toHaveJSProperty(
            "duration",
            project === "Orrery" ? 36 : 52,
        );
        await expect(clip).toHaveJSProperty("loop", true);
        await expect(link).toHaveCount(project === "Orrery" ? 1 : 0);
        const freeApp = player.getByRole("link", {
            name: "Explore OmniScale for free",
        });
        await expect(freeApp).toHaveCount(project === "OmniScale" ? 1 : 0);
        if (project === "OmniScale")
            await expect(freeApp).toHaveAttribute(
                "href",
                "https://omniscale.pages.dev/",
            );
        await player.locator(".showcase-stages button").last().click();
        await expect
            .poll(() => clip.evaluate((v) => v.currentTime))
            .toBeCloseTo(project === "Orrery" ? 28 : 44);
        await player.getByLabel("Subtitles").selectOption("zh-Hans");
        await expect(player.locator(".showcase-caption")).toContainText(
            project === "Orrery" ? "近日点" : "银河系",
        );
    }
    await expect(page.locator("#tools")).not.toContainText(/Orrery|OmniScale/);
    await expect(page.locator("#tools #number-meadow")).toHaveCount(1);
});

test("Free education is labelled in each site language", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 790 });
    await page.goto("/?industry=education&project=omniscale#workflows");
    for (const [lang, title, invitation] of [
        ["ms", "Projek Pendidikan Percuma", "Terokai secara percuma"],
        ["zh-Hans", "免费教育探索项目", "免费探索"],
        ["en", "Free Education Projects", "Explore for free"],
    ]) {
        await page
            .locator(".company-header .svc-preferences select")
            .first()
            .selectOption(lang);
        await expect(page.locator(".science-picker h2")).toHaveText(title);
        await expect(
            page.locator(".showcase-player .showcase-kind"),
        ).toHaveText(invitation);
        expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(320);
    }
});

test("Orrery follows both comets through perihelion and loops to Saturn", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?industry=education#workflows");
    const player = page.locator(".showcase-player");
    const clip = player.locator("video");
    const captions = player.locator(".showcase-caption");
    await expect(clip).toHaveJSProperty("duration", 36);
    for (const [name, start] of [
        ["Halley’s comet", 20],
        ["Comet NEOWISE", 28],
    ] as const) {
        const chapter = player.getByRole("button", { name });
        await chapter.click();
        await expect
            .poll(() => clip.evaluate((v) => v.currentTime))
            .toBeCloseTo(start);
        await expect(chapter).toHaveAttribute("aria-current", "step");
        for (const [id, tail] of [
            ["en", "ion tail"],
            ["ms", "ekor ion"],
            ["zh-Hans", "离子尾"],
        ]) {
            await player.getByLabel("Subtitles").selectOption(id);
            await expect(captions).toContainText(tail);
        }
    }
    await clip.evaluate((v) => {
        v.currentTime = 35.8;
    });
    await player.getByRole("button", { name: "Play", exact: true }).click();
    await expect(captions).toContainText("土星");
});

test("OmniScale synchronises all eight chapters, captions and the loop", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?industry=education&project=omniscale#workflows");
    const player = page.locator(".showcase-player");
    const clip = player.locator("video");
    const chapters = player
        .getByRole("list", { name: "Explore by topic" })
        .getByRole("button");
    await expect(clip).toHaveJSProperty("duration", 52);
    await expect(chapters).toHaveCount(8);
    const times = [0, 5, 10, 15, 20, 28, 36, 44];
    for (const [i, start] of times.entries()) {
        await chapters.nth(i).click();
        await expect
            .poll(() => clip.evaluate((v) => v.currentTime))
            .toBeCloseTo(start);
        await expect(chapters.nth(i)).toHaveAttribute("aria-current", "step");
    }
    for (const [id, words] of [
        ["en", ["heart", "whale", "shadow", "solar neighbourhood"]],
        ["ms", ["jantung", "paus", "lohong hitam", "Matahari"]],
        ["zh-Hans", ["心脏", "蓝鲸", "黑洞", "太阳"]],
    ] as const) {
        await player.getByLabel("Subtitles").selectOption(id);
        for (const [i, word] of words.entries()) {
            await clip.evaluate(
                (v, time) => {
                    v.currentTime = time;
                },
                times[i + 4] + 4,
            );
            await expect(player.locator(".showcase-caption")).toContainText(
                word,
            );
            await expect(chapters.nth(i + 4)).toHaveAttribute(
                "aria-current",
                "step",
            );
        }
    }
    await clip.evaluate((v) => {
        v.currentTime = 51.75;
    });
    await player.getByRole("button", { name: "Play", exact: true }).click();
    await expect(chapters.first()).toHaveAttribute("aria-current", "step");
    await expect(player.locator(".showcase-caption")).toContainText("水分子");
});

test("Number Meadow is a development preview with independent lesson and garden captions", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/products#number-meadow");
    const meadow = page.locator("#number-meadow");
    await expect(meadow.getByText("In development")).toBeVisible();
    await expect(meadow.getByText(/covers mathematics only/)).toBeVisible();
    const movie = meadow.locator("video");
    await expect(meadow).toContainText("Ages 4–12");
    await expect(movie).toHaveJSProperty("duration", 50);
    await meadow
        .getByRole("button", { name: "Ages 4–6 · Picture counting" })
        .click();
    await expect(movie).toHaveJSProperty("paused", false);
    async function checkCaptions(time: number, cues: Record<string, string>) {
        await movie.evaluate((v, seconds) => {
            v.pause();
            v.currentTime = seconds;
        }, time);
        for (const [id, text] of Object.entries(cues)) {
            await meadow.getByLabel("Subtitles").selectOption(id);
            await expect
                .poll(() =>
                    movie.evaluate(
                        (v) =>
                            (
                                Array.from(v.textTracks).find(
                                    (track) => track.mode === "showing",
                                )?.activeCues?.[0] as VTTCue
                            )?.text,
                    ),
                )
                .toContain(text);
        }
    }
    await checkCaptions(14, {
        en: "Tap each sun",
        ms: "Ketik setiap matahari",
        "zh-Hans": "点按小太阳",
    });
    for (const [label, start] of [
        ["Ages 7–9 · Times tables", 20],
        ["Ages 10–12 · Double brackets", 26],
    ] as const) {
        const chapter = meadow.getByRole("button", { name: label });
        await chapter.click();
        await expect(chapter).toHaveAttribute("aria-current", "time");
        const time = await movie.evaluate((v) => v.currentTime);
        expect(time).toBeGreaterThanOrEqual(start);
        expect(time).toBeLessThan(start + 3);
        const band = start === 20 ? "7–9" : "10–12";
        await checkCaptions(start + 1, { en: band, ms: band, "zh-Hans": band });
    }
    const garden = meadow.getByRole("button", {
        name: "My Garden",
        exact: true,
    });
    await garden.click();
    await expect(movie).toHaveJSProperty("paused", false);
    await expect(garden).toHaveAttribute("aria-current", "time");
    const position = await movie.evaluate((v) => v.currentTime);
    expect(position).toBeGreaterThanOrEqual(34);
    expect(position).toBeLessThan(37.7);
    await checkCaptions(41, { en: "fox", ms: "rubah", "zh-Hans": "狐狸" });
    await expect(
        page.locator("#dashboard-engine").getByLabel("Subtitles"),
    ).toHaveValue("en");
    await meadow.getByRole("button", { name: "Replay preview" }).click();
    await expect
        .poll(() => movie.evaluate((v) => v.currentTime))
        .toBeLessThan(2);
    await expect(movie).toHaveJSProperty("muted", true);
});
