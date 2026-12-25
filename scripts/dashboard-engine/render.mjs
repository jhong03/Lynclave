// Render with node scripts/dashboard-engine/render.mjs <path-to-store-assets>.
// The original Dashboard Engine files are only read. Intermediate frames stay in .local.
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import {
    mkdirSync,
    readFileSync,
    renameSync,
    mkdtempSync,
    writeFileSync,
} from "node:fs";
import { resolve, join } from "node:path";
import { chromium } from "@playwright/test";
import { score } from "./score.mjs";
import { prepare } from "./visuals.mjs";

if (!process.argv[2])
    throw Error("Pass the Dashboard Engine store-assets directory.");
const assets = resolve(process.argv[2]),
    source = join(assets, "trailer");
const out = resolve("public/media/showcase"),
    local = resolve(".local");
for (const dir of [out, local]) mkdirSync(dir, { recursive: true });
const work = mkdtempSync(join(local, "engine-"));
const fps = 24;
const clips = [
    // In, out, feature, file, source time, crop, optional frame cap.
    [0, 2.5, ""],
    [
        2.5,
        5.5,
        "SYSTEM VITALS",
        "dashboard-engine-voice-assistant.mp4",
        0,
        null,
        1,
    ],
    // Hold the full desktop just before the original, mismatched reply and store banner.
    [
        5.5,
        17.5,
        "LOCAL ASSISTANT",
        "dashboard-engine-voice-assistant.mp4",
        0,
        null,
        99,
    ],
    [
        17.5,
        21,
        "APP LAUNCHER",
        "dashboard-engine-trailer.mp4",
        32.45,
        "1800:742:60:26",
    ],
    [
        21,
        24.75,
        "FOCUS & PLANNING",
        "dashboard-engine-trailer.mp4",
        41.0,
        "1800:756:60:34",
    ],
    [
        24.75,
        32.25,
        "VOICE TUNING",
        "showcase/frames/tuning/f%04d.jpg",
        1.1,
        "1536:780:380:80",
    ],
    [
        32.25,
        38.75,
        "LAYOUT EDITOR",
        "editor-segment.mp4",
        0.8,
        "1344:604:220:210",
    ],
    [
        38.75,
        41.5,
        "DESKTOP THEMES",
        "dashboard-engine-trailer.mp4",
        54.55,
        "1920:784:0:0",
    ],
    [41.5, 45, ""],
];
const duration = clips.at(-1)[1];
const replyStart = clips[2][0] + (clips[2][6] - 1) / fps;
const ff = (...args) =>
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args], {
        windowsHide: true,
        stdio: "inherit",
    });
const encoded = (file) => readFileSync(file).toString("base64");
const frameName = (id, num) =>
    join(work, id + "-" + String(num).padStart(4, "0") + ".jpg");
for (const [id, [start, end, , file, at, crop, cap]] of clips.entries()) {
    if (!file) continue;
    const input = file.includes("%")
        ? ["-framerate", "30", "-start_number", String(Math.round(at * 30))]
        : ["-ss", String(at)];
    ff(
        ...input,
        "-i",
        join(source, file),
        "-an",
        "-vf",
        (crop ? "crop=" + crop + "," : "") +
            "fps=24,scale=1280:-2:flags=lanczos",
        "-frames:v",
        String(cap ?? (end - start) * fps),
        "-q:v",
        "2",
        join(work, id + "-%04d.jpg"),
    );
}
console.log("Prepared source frames", work);
score(join(work, "score.pcm"), duration);
// Drive the Aegis level meter from the same samples as the spoken reply.
const reply = join(work, "reply.wav");
ff(
    "-i",
    "scripts/dashboard-engine/system-report.wav",
    "-af",
    "atempo=1.075,volume=3dB",
    "-ar",
    "24000",
    "-ac",
    "1",
    reply,
);
const pcm = execFileSync(
    "ffmpeg",
    ["-loglevel", "error", "-i", reply, "-f", "s16le", "pipe:1"],
    { windowsHide: true },
);
const frameBytes = (24000 / fps) * 2;
const levels = [];
for (let i = 0; i < pcm.length; i += frameBytes) {
    let sum = 0;
    for (let j = i; j < Math.min(i + frameBytes, pcm.length); j += 2)
        sum += (pcm.readInt16LE(j) / 32768) ** 2;
    levels.push(Math.min(1, Math.sqrt(sum / (frameBytes / 2)) * 5));
}
const audio = join(work, "mix.wav");
ff(
    "-f",
    "s16le",
    "-ar",
    "48000",
    "-ac",
    "2",
    "-i",
    join(work, "score.pcm"),
    "-i",
    join(source, "narration/01-intro.wav"),
    "-i",
    reply,
    "-i",
    join(source, "showcase/tuning.wav"),
    "-filter_complex",
    [
        "[1:a]aresample=48000,adelay=460:all=1[intro]",
        "[2:a]aresample=48000,adelay=" +
            Math.round(replyStart * 1000) +
            ":all=1[reply]",
        "[3:a]aresample=48000,adelay=25390:all=1[voice]",
        "[0:a][intro][reply][voice]amix=inputs=4:duration=first:normalize=0,alimiter=limit=0.88:level=0:latency=1",
    ].join(";"),
    "-ar",
    "48000",
    audio,
);

const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL ?? "msedge",
});
try {
    const page = await browser.newPage({
        viewport: { width: 1280, height: 720 },
    });
    await page.evaluate(prepare, {
        duration,
        dashboardStart: clips[1][0],
        clockFont: encoded(
            join(assets, "../src/fonts/ShareTechMono-400.woff2"),
        ),
        replyStart,
        levels,
        fps,
        wordmark: encoded(join(assets, "../brand/DEHori1.png")),
        lynx: encoded("public/brand/lynclave-lynx.webp"),
        font: encoded(
            "node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
        ),
    });
    const output = join(work, "dashboard-engine.mp4");
    const encoder = spawn(
        "ffmpeg",
        [
            "-loglevel",
            "error",
            "-y",
            "-f",
            "image2pipe",
            "-framerate",
            "24",
            "-c:v",
            "mjpeg",
            "-i",
            "pipe:0",
            "-i",
            audio,
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "18",
            "-g",
            "48",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "160k",
            "-movflags",
            "+faststart",
            output,
        ],
        { stdio: ["pipe", "inherit", "inherit"], windowsHide: true },
    );
    const done = once(encoder, "close");
    try {
        for (const [
            id,
            [start, end, label, file, , , cap],
        ] of clips.entries()) {
            for (let i = 0; i < (end - start) * fps; i++) {
                const pic = file
                    ? encoded(frameName(id, Math.min(i + 1, cap ?? Infinity)))
                    : null;
                const data = await page.evaluate(
                    (options) => window.paint(options),
                    { id, start, end, label, pic, i },
                );
                const jpg = Buffer.from(data, "base64");
                if (id === 1 && i === 36)
                    writeFileSync(join(work, "poster.jpg"), jpg);
                if (!encoder.stdin.write(jpg))
                    await once(encoder.stdin, "drain");
            }
            console.log("Rendered", end, "seconds", label);
        }
    } finally {
        encoder.stdin.end();
    }
    if ((await done)[0] !== 0) throw Error("Video encoding failed.");
    ff(
        "-i",
        join(work, "poster.jpg"),
        "-quality",
        "94",
        join(work, "dashboard-engine.webp"),
    );
    for (const extension of ["mp4", "webp"]) {
        const name = "dashboard-engine." + extension;
        renameSync(join(work, name), join(out, name));
    }
} finally {
    await browser.close();
}
