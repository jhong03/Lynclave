// Runs inside an isolated Playwright page. All animation uses the output frame clock.
export async function prepare({
    wordmark,
    lynx,
    font,
    duration,
    dashboardStart,
    clockFont,
    replyStart,
    levels,
    fps,
}) {
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 720;
    const c = canvas.getContext("2d", { alpha: false });
    const face = new FontFace(
        "Space",
        "url(data:font/woff2;base64," + font + ")",
        { weight: "300 700" },
    );
    document.fonts.add(await face.load());
    const mono = new FontFace(
        "DashboardClock",
        "url(data:font/woff2;base64," + clockFont + ")",
    );
    document.fonts.add(await mono.load());
    async function decode(data, type) {
        const img = new Image();
        img.src = "data:image/" + type + ";base64," + data;
        await img.decode();
        return img;
    }
    const brand = await decode(wordmark, "png"),
        mark = await decode(lynx, "webp");
    const tau = 2 * Math.PI;
    const clamp = (t) => Math.max(0, Math.min(t, 1));
    const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
    const path = (points, color, width = 1) => {
        c.beginPath();
        for (const [x, y] of points) c.lineTo(x, y);
        c.strokeStyle = color;
        c.lineWidth = width;
        c.stroke();
    };
    function caption(text, x, y, size, color, align = "left", space = 0) {
        c.fillStyle = color;
        c.font = "600 " + size + "px Space";
        c.letterSpacing = space + "px";
        c.textAlign = align;
        c.fillText(text, x, y);
        c.letterSpacing = "0px";
    }
    function background(t) {
        const g = c.createRadialGradient(640, 340, 50, 640, 340, 745);
        g.addColorStop(0, "#113653");
        g.addColorStop(0.48, "#081e32");
        g.addColorStop(1, "#020710");
        c.fillStyle = g;
        c.fillRect(0, 0, 1280, 720);
        for (let i = 0; i < 33; i++)
            path(
                [
                    [i * 40, 0],
                    [i * 40, 720],
                ],
                "#4487a618",
            );
        for (let j = 0; j < 19; j++)
            path(
                [
                    [0, j * 40],
                    [1280, j * 40],
                ],
                "#4487a618",
            );
        for (let i = 0; i < 85; i++) {
            const x =
                (i * 947.5 + (t / duration) * (i % 2 ? 1280 : -1280) + 1280) %
                1280;
            const y = (i * 83.3) % 720;
            c.fillStyle = i % 3 ? "#63cfff55" : "#b7fbff9a";
            c.fillRect(x, y, 1.6, 1.6);
        }
    }
    function signature(x, y, scale) {
        c.save();
        c.translate(x, y);
        c.scale(scale, scale);
        c.filter = "invert(1) hue-rotate(180deg)";
        c.drawImage(mark, 0, -39, 46, 46);
        c.filter = "none";
        caption("Lynclave", 51, -3, 35, "#e6f6ff", "left", -1.6);
        c.restore();
    }
    function titles(t) {
        c.save();
        c.translate(640, 345);
        for (let i = 0; i < 8; i++) {
            const r = 236 + i * 16;
            c.beginPath();
            c.arc(0, 0, r, 0, tau);
            c.lineWidth = i === 3 ? 9 : 1.5;
            c.strokeStyle = i === 3 ? "#65e4ff4a" : "#36729569";
            if (i === 3) c.setLineDash([1.5, 9]);
            c.stroke();
            c.setLineDash([]);
            const a = ((t * tau) / duration) * (i % 2 ? 2 : -2) + i * 1.87;
            c.beginPath();
            c.arc(0, 0, r, a, a + (0.25 + i * 0.053));
            c.strokeStyle = i % 2 ? "#63deff94" : "#268ec9a0";
            c.lineWidth = 2;
            c.stroke();
        }
        for (const d of [-1, 1]) {
            for (let j = 0; j < 6; j++) {
                const z = (j - 2.5) * 18;
                path(
                    [
                        [d * 660, 2 * z],
                        [d * (532 + j * 8), 2 * z],
                        [d * (532 + j * 8 - Math.abs(z)), z],
                        [d * 417, z],
                    ],
                    "#369bc278",
                    1.4,
                );
                c.fillStyle = "#61dbf5";
                c.fillRect(d * 417 - 2, z - 2, 4, 4);
            }
        }
        const s = 1 + 0.035 * Math.sin(((t * tau) / duration) * 4);
        c.scale(s, s);
        c.shadowColor = "#000914";
        c.shadowBlur = 42;
        c.drawImage(brand, -378, -156, 756, (756 * brand.height) / brand.width);
        c.shadowBlur = 0;
        caption("by", -116, 171, 26, "#86b3c8");
        signature(-70, 173, 1.02);
        c.restore();
    }
    // The first line and each reading appear in time with the recorded voice.
    function report(t) {
        const frame = Math.round(t * fps);
        c.fillStyle = "#0b1825";
        c.fillRect(879, 208, 39, 33);
        c.fillStyle = "#50ddff";
        c.shadowBlur = 5;
        c.shadowColor = "#00bbff99";
        for (let j = 0; j < 5; j++) {
            const level = levels[frame - Math.abs(2 - j)] ?? 0;
            const height = 3 + level * (19 - 4 * Math.abs(2 - j));
            c.fillRect(885 + j * 5.5, 233 - height, 3, height);
        }
        c.shadowBlur = 0;
        const phrases = [
            [0, "All systems nominal.", 0],
            [1.3, "CPU usage is at 34%,", 1],
            [3.52, " memory is at 58%,", 1],
            [5.14, "and you have 530 GB free.", 2],
        ];
        const lines = ["", "", ""];
        for (const [at, text, row] of phrases) {
            lines[row] += text.slice(
                0,
                Math.ceil(clamp((t - at) / 0.72) * text.length),
            );
        }
        const height =
            45 + 24 * (smooth((t - 1.24) / 0.15) + smooth((t - 5.08) / 0.15));
        c.beginPath();
        c.roundRect(373, 331, 443, height, [10, 10, 10, 2]);
        c.fillStyle = "#11202d";
        c.fill();
        c.strokeStyle = "#20303b";
        c.stroke();
        c.fillStyle = "#e7f6ff";
        c.font = '18px "Segoe UI", sans-serif';
        c.textAlign = "left";
        lines.forEach((line, index) => c.fillText(line, 387, 360 + index * 24));
    }
    // The source recording contains a fixed 11:38:59. Sample its brightness
    // so the replacement fades behind the translucent assistant at the same rate.
    const digits = document.createElement("canvas");
    digits.width = 144;
    digits.height = 30;
    const dial = digits.getContext("2d", { willReadFrequently: true });
    function clock(img, elapsed) {
        const time = 11 * 3600 + 38 * 60 + 59 + elapsed;
        const display = new Date(Math.floor(time) * 1000)
            .toISOString()
            .slice(11, 19);
        dial.drawImage(img, 574, 230, 144, 30, 0, 0, 144, 30);
        const pixels = dial.getImageData(0, 0, 144, 30).data;
        let contrast = 0;
        for (let row = 5; row < 25; row++) {
            const edge = 4 * row * 144 + 1;
            for (let x = 6; x < 138; x++) {
                contrast = Math.max(
                    contrast,
                    pixels[edge + 4 * x] - pixels[edge],
                );
            }
        }
        const visibility = clamp(contrast / 195);
        // Extend the clean edge row by row, retaining the assistant's divider.
        dial.drawImage(img, 574, 230, 2, 30, 0, 0, 144, 30);
        dial.save();
        dial.globalAlpha = visibility;
        dial.font = "29px DashboardClock";
        dial.textAlign = "center";
        dial.fillStyle = "#9ce6ee";
        dial.shadowColor = "#58dfff66";
        dial.shadowBlur = 11;
        dial.fillText(display, 72, 25);
        dial.restore();
        c.drawImage(digits, 574, 230);

        // Sweep one division per second, continuously across the scene boundary.
        const angle = tau * ((time % 60) / 60 - 0.25);
        c.save();
        // Keep the sweep behind the top edge of the assistant window.
        c.beginPath();
        c.rect(0, 0, canvas.width, 203);
        c.clip();
        c.translate(646.5, 252);
        c.rotate(angle);
        c.globalAlpha *= 0.35 + 0.65 * visibility;
        c.shadowBlur = 6;
        c.shadowColor = "#54e5ff";
        c.strokeStyle = "#73e8ff";
        c.lineWidth = 2;
        c.beginPath();
        c.arc(0, 0, 204, -0.13, 0);
        c.stroke();
        path(
            [
                [190, 0],
                [205, 0],
            ],
            "#bcf7ff",
            2.5,
        );
        c.restore();
    }
    window.paint = async ({ id, start, end, label, pic, i }) => {
        const local = i / fps,
            t = start + local,
            left = end - t;
        background(t);
        const alpha =
            smooth((id === 0 || id === 2 ? 1 : local) / 0.28) *
            smooth((id === 8 || id === 1 ? 1 : left) / 0.28);
        c.save();
        c.globalAlpha = alpha;
        if (!pic) titles(t);
        else if (id === 1 || id === 2) {
            const img = await decode(pic, "jpeg");
            c.drawImage(img, 0, 0, canvas.width, canvas.height);
            clock(img, t - dashboardStart);
            if (t >= replyStart) report(t - replyStart);
        } else {
            const img = await decode(pic, "jpeg");
            const scene = local / (end - start);
            const width = Math.min(1176, (520 * img.width) / img.height);
            const height = (width * img.height) / img.width;
            const x = (1280 - width) / 2,
                y = 355 - height / 2;
            caption("0" + (id - 2), 54, 60, 23, "#58e2fc");
            path(
                [
                    [100, 40],
                    [100, 60],
                ],
                "#4887ab",
                2,
            );
            caption(label, 123, 60, 22, "#c1edff", "left", 3);
            signature(1092, 60, 0.74);
            c.save();
            c.beginPath();
            c.roundRect(x, y, width, height, 12);
            c.shadowBlur = 36;
            c.shadowColor = "#010611";
            c.fillStyle = "#040913";
            c.fill();
            c.shadowBlur = 0;
            c.clip();
            const zoom = 1 + 0.012 * scene;
            c.drawImage(
                img,
                640 - (width * zoom) / 2,
                355 - (height * zoom) / 2,
                width * zoom,
                height * zoom,
            );
            c.restore();
            c.strokeStyle = "#4b9ec4a8";
            c.lineWidth = 1.5;
            c.stroke();
            for (const [a, b] of [
                [x, y],
                [x + width, y + height],
            ]) {
                const d = a < 640 ? 1 : -1;
                path(
                    [
                        [a - d * 8, b + d * 23],
                        [a - d * 8, b - d * 8],
                        [a + d * 30, b - d * 8],
                    ],
                    "#53dffd",
                    2,
                );
            }
            for (let k = 3; k <= 7; k++) {
                c.fillStyle = id === k ? "#70ebff" : "#33536d";
                c.fillRect(576 + (k - 3) * 27, 648, 19, 3);
            }
        }
        c.restore();
        return canvas.toDataURL("image/jpeg", 0.98).split(",")[1];
    };
}
