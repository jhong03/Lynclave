import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, rename } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { dashboardFrame } from "./showcase/dashboard-frame.mjs";
import { workflows } from "./showcase/workflows.mjs";
import educationAndHospitality from "./showcase/education-and-hospitality.mjs";
import logisticsAndManufacturing from "./showcase/logistics-and-manufacturing.mjs";
import retailAndBeauty from "./showcase/retail-and-beauty.mjs";

const dashboards = {
    ...retailAndBeauty,
    ...educationAndHospitality,
    ...logisticsAndManufacturing,
};
const output = fileURLToPath(
    new URL("../public/media/showcase/", import.meta.url),
);
const viewport = { width: 1024, height: 576 };
const fps = 24;
const secondsPerChapter = 5;

// Record the visible results of browser actions independently of machine speed.
async function capture(page, dashboard, workflow) {
    const frames = [];
    const pointer = [{ time: 0, x: 395, y: 328 }];
    const clicks = [];

    async function snapshot(time, dissolve = false) {
        const data = await page.screenshot({ type: "png", caret: "hide" });
        frames.push({ time, dissolve, image: data.toString("base64") });
    }

    async function click(target, time, travel, offset) {
        const box = await target.boundingBox();
        if (
            !box ||
            box.y + box.height > viewport.height ||
            box.x + box.width > viewport.width
        ) {
            throw new Error("Control outside recording: " + target);
        }
        const x = Math.round(box.x + (offset ?? box.width / 2));
        const y = Math.round(box.y + box.height / 2);
        pointer.push(
            { ...pointer.at(-1), time: time - travel },
            { time, x, y },
        );
        clicks.push({ time, x, y });
        await page.mouse.move(x, y);
        await page.mouse.click(x, y);
    }

    const showDashboard = async (index) => {
        await page.setContent(dashboardFrame(dashboard, workflow, index));
        const overflow = await page.evaluate(() => {
            const elements = document.querySelectorAll(
                "header, section, .summary",
            );
            return Array.from(elements).some(
                (el) =>
                    el.scrollHeight > el.clientHeight ||
                    el.scrollWidth > el.clientWidth,
            );
        });
        if (overflow)
            throw new Error("Dashboard exceeds the frame: " + dashboard.app);
    };

    await showDashboard(0);
    await snapshot(0);
    for (const [index, task] of workflow.tasks.entries()) {
        const start = index * secondsPerChapter;
        await click(page.locator(".summary button"), start + 0.76, 0.62);
        await page.locator("form").waitFor({ state: "visible" });
        const button = page.locator("form button");
        const overlaps = await button.evaluate(
            (el) =>
                el.previousElementSibling.getBoundingClientRect().bottom >
                el.getBoundingClientRect().top,
        );
        if (overlaps)
            throw new Error("Form overlaps submit button: " + task.open);
        await snapshot(start + 0.84, true);

        const inputs = page.locator(
            "form > .field, form > .option, form > fieldset",
        );
        const final = index === workflow.tasks.length - 1;
        const interval = (final ? 2 : 2.5) / task.fields.length;
        for (const [fieldIndex, field] of task.fields.entries()) {
            const time = start + 1.38 + interval * fieldIndex;
            const group = inputs.nth(fieldIndex);
            const control = group
                .locator("input")
                .nth(field.type === "radio" ? field.value : 0);
            const typing = field.type === "text";
            await click(
                control,
                time,
                fieldIndex === 0 ? 0.44 : 0.32,
                typing ? 36 : undefined,
            );
            await snapshot(time + 0.06);
            if (typing) {
                const point = pointer.at(-1);
                pointer.push(
                    { ...point, time: time + 0.1 },
                    { time: time + 0.39, x: point.x + 251, y: point.y + 10 },
                );
                const chunks = field.value.match(/.{1,2}/gu);
                for (const [i, chunk] of chunks.entries()) {
                    await page.keyboard.insertText(chunk);
                    await snapshot(
                        time +
                            0.09 +
                            ((interval - 0.48) * (i + 1)) / chunks.length,
                    );
                }
                if ((await control.inputValue()) !== field.value)
                    throw new Error("Input did not update: " + field.label);
            } else if (!(await control.isChecked())) {
                throw new Error("Missed selection: " + field.label);
            }
        }
        const saveTime = start + (final ? 3.47 : 4.02);
        await click(button, saveTime, 0.37);
        await page.locator("form[data-saved=true]").waitFor({ timeout: 1500 });
        await snapshot(saveTime + 0.04);
        await showDashboard(index + 1);
        await snapshot(saveTime + 0.12, true);
        const saved = pointer.at(-1);
        pointer.push(
            { ...saved, time: saveTime + 0.25 },
            {
                time: saveTime + 0.77,
                x: 473,
                y: 331 + dashboard.scenes[index].active * 60,
            },
        );
    }
    return { frames, pointer, clicks };
}

// Paint one cursor over the captured UI so clicks, text and transitions rewind together.
async function prepareFrames({ frames, pointer, clicks }) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 576;
    const context = canvas.getContext("2d", { alpha: false });
    const cursor = new Path2D("M0 0 L1 31 L9 23 L15 36 L22 33 L16 20 L28 20 Z");
    for (const frame of frames) {
        const image = new Image();
        image.src = "data:image/png;base64," + frame.image;
        await image.decode();
        frame.image = image;
    }
    const ease = (t) => t * t * (3 - 2 * t);
    function cursorPosition(time) {
        const next = pointer.findIndex((point) => point.time > time);
        if (next < 0) return pointer.at(-1);
        const from = pointer[next - 1];
        const to = pointer[next];
        const t = ease((time - from.time) / (to.time - from.time));
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const curve =
            Math.sin(Math.PI * t) * Math.min(1, Math.hypot(dx, dy) / 260);
        return {
            x: from.x + dx * t + curve * (dy > 0 ? -12 : 13),
            y: from.y + dy * t + curve * (dx > 0 ? -19 : 17),
        };
    }

    window.renderFrame = (time) => {
        const index = frames.findLastIndex((frame) => frame.time <= time);
        const frame = frames[index];
        context.save();
        if (frame.dissolve && time - frame.time < 0.14) {
            context.drawImage(frames[index - 1].image, 0, 0);
            context.globalAlpha = ease((time - frame.time) / 0.14);
        }
        context.drawImage(frame.image, 0, 0);
        context.restore();
        const position = cursorPosition(time);
        let scale = 1;
        for (const click of clicks) {
            const age = time - click.time;
            if (age >= -0.05 && age < 0.13)
                scale = 1 - 0.2 * Math.sin(((age + 0.05) / 0.18) * Math.PI);
            if (age < 0 || age > 0.36) continue;
            context.save();
            context.globalAlpha = (1 - age / 0.36) * 0.9;
            context.strokeStyle = "#1672e6";
            context.lineWidth = 3;
            context.fillStyle = "#30b8ff38";
            context.beginPath();
            context.arc(
                click.x,
                click.y,
                7 + 24 * Math.sqrt(age / 0.36),
                0,
                Math.PI * 2,
            );
            context.fill();
            context.stroke();
            context.restore();
        }
        context.save();
        context.translate(position.x, position.y);
        context.scale(scale, scale);
        context.lineJoin = "round";
        context.lineWidth = 3.6;
        context.shadowColor = "#001a3d88";
        context.shadowBlur = 4;
        context.shadowOffsetY = 2;
        context.strokeStyle = "#ffffff";
        context.stroke(cursor);
        context.fillStyle = "#111e31";
        context.fill(cursor);
        context.restore();
        return canvas.toDataURL("image/png").split(",")[1];
    };
}

async function render(page, id, recording) {
    await page.evaluate(prepareFrames, recording);
    const file = join(output, id + ".mp4");
    const temporary = join(output, id + "." + process.pid + ".mp4");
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
            "20",
            "-pix_fmt",
            "yuv420p",
            "-g",
            "12",
            "-bf",
            "0",
            "-movflags",
            "+faststart",
            temporary,
        ],
        { stdio: ["pipe", "inherit", "inherit"], windowsHide: true },
    );
    const done = once(encoder, "close");
    try {
        const duration = workflows[id].tasks.length * secondsPerChapter;
        for (let i = 0; i < duration * fps; i++) {
            const image = await page.evaluate(
                (time) => window.renderFrame(time),
                i / fps,
            );
            if (!encoder.stdin.write(Buffer.from(image, "base64")))
                await once(encoder.stdin, "drain");
        }
    } finally {
        encoder.stdin.end();
    }
    if ((await done)[0] !== 0) throw new Error("FFmpeg failed for " + id);
    execFileSync(
        "ffmpeg",
        [
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-i",
            temporary,
            "-frames:v",
            "1",
            "-c:v",
            "libwebp",
            "-quality",
            "92",
            join(output, id + "-poster.webp"),
        ],
        { windowsHide: true },
    );
    await rename(temporary, file);
}

await mkdir(output, { recursive: true });
const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL ?? "msedge",
});
try {
    const page = await browser.newPage({ viewport });
    for (const [id, dashboard] of Object.entries(dashboards)) {
        const recording = await capture(page, dashboard, workflows[id]);
        await render(page, id, recording);
        console.log(
            "Rendered " + id + " with " + recording.clicks.length + " clicks.",
        );
    }
} finally {
    await browser.close();
}
