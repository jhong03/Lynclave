// Shared by the homepage and the standalone design study (including file:// previews).
(() => {
    if (
        typeof customElements === "undefined" ||
        customElements.get("lynclave-circuit")
    )
        return;
    const hybridPreset = Object.freeze([300, 85, 100, 400]); // radius (px), brightness (%), delay and afterglow (ms)
    class CircuitField extends HTMLElement {
        static hybridPreset = hybridPreset;
        connectedCallback() {
            const base = document.createElement("canvas"),
                light = document.createElement("canvas");
            // Keep rendering internals outside the server-rendered React tree.
            const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
            for (const canvas of [base, light]) {
                canvas.style.cssText =
                    "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
            }
            root.replaceChildren(base, light);
            this.renderer = mount(
                base.getContext("2d"),
                light.getContext("2d"),
                this.hasAttribute("preview"),
            );
        }
        disconnectedCallback() {
            this.renderer?.dispose();
            this.renderer = null;
        }
        configure(mode, values) {
            this.renderer?.configure(mode, values);
        }
    }
    function mount(base, light, preview) {
        const plate = document.createElement("canvas").getContext("2d");
        if (!base || !light || !plate) return;
        const tau = Math.PI * 2;
        const logo = new Image();
        logo.src = preview
            ? document.querySelector(".brand img").src
            : "/brand/lynclave-lynx.webp";
        const reduced = matchMedia("(prefers-reduced-motion: reduce)");
        const controller = new AbortController();
        const passive = { passive: true, signal: controller.signal };
        let parameters = hybridPreset;
        let mode = preview ? null : "c",
            w,
            h,
            dpr,
            cx,
            cy,
            seed,
            frame,
            lastInput = 0,
            last = 0,
            level = 1,
            hovering = true,
            guided = true;
        let trails = [],
            pulses = [],
            nodes = [],
            edges = [],
            dust = [];
        const pointer = { x: 0, y: 0 },
            target = { x: 0, y: 0 };
        function rand() {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            return seed / 4294967296;
        }
        function line(ctx, points, color, width = 1) {
            ctx.beginPath();
            for (const [x, y] of points) ctx.lineTo(x, y);
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.stroke();
        }
        function dot(ctx, x, y, r, color, stroke = 0) {
            ctx.beginPath();
            ctx.arc(x, y, r, 0, tau);
            if (stroke) {
                ctx.strokeStyle = color;
                ctx.lineWidth = stroke;
                ctx.stroke();
            } else {
                ctx.fillStyle = color;
                ctx.fill();
            }
        }
        function bloom(ctx, x, y, r, color, strength = 1) {
            const g = ctx.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, color);
            g.addColorStop(1, "transparent");
            ctx.globalAlpha = strength;
            ctx.fillStyle = g;
            ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
            ctx.globalAlpha = 1;
        }
        function pad(x, y, size) {
            dot(plate, x, y, size + 1.4, "#041229");
            dot(plate, x, y, size, "#66eaff", 1.25);
            if (size > 3) dot(plate, x, y, 1.2, "#c3faff");
        }
        function chip(x, y, size, main) {
            plate.save();
            plate.translate(x, y);
            for (const n of [size + 9, size + 4, size]) {
                const k = n - 9;
                const box = [
                    [-k, -n],
                    [k, -n],
                    [n, -k],
                    [n, k],
                    [k, n],
                    [-k, n],
                    [-n, k],
                    [-n, -k],
                    [-k, -n],
                ];
                line(plate, box, n === size ? "#71eeff" : "#196bc9", 1.3);
                plate.fillStyle = "#07172f";
                plate.fill();
            }
            if (
                main &&
                logo.naturalWidth &&
                !hero?.querySelector(".header-wave")
            ) {
                plate.filter = "invert(1) hue-rotate(180deg)";
                plate.drawImage(
                    logo,
                    -size * 0.77,
                    -size * 0.77,
                    size * 1.54,
                    size * 1.54,
                );
                plate.filter = "none";
            } else {
                for (let i = -2; i <= 2; i++)
                    line(
                        plate,
                        [
                            [-size * 0.5, i * 5],
                            [size * 0.5, i * 5],
                        ],
                        "#29659a",
                        2,
                    );
            }
            for (let i = 0; i < 4; i++) {
                plate.rotate(Math.PI / 2);
                dot(plate, size - 9, size - 9, 1.8, "#62e5ff");
                for (let p = -size + 14; p <= size - 12; p += 7) {
                    line(
                        plate,
                        [
                            [p, size + 1],
                            [p, size + 8],
                        ],
                        "#68deff",
                        2,
                    );
                }
            }
            plate.restore();
        }
        // Route parallel buses out of four sides of each chip, with 45-degree bends and plated vias.
        function board(hybrid) {
            const pitch = hybrid ? 440 : 478;
            for (
                let i = -Math.ceil(cx / pitch);
                i <= Math.ceil((w - cx) / pitch);
                i++
            ) {
                for (
                    let j = -Math.ceil(cy / pitch);
                    j <= Math.ceil((h - cy) / pitch);
                    j++
                ) {
                    const x = cx + i * pitch,
                        y = cy + j * pitch;
                    const main = !i && !j;
                    const size = main ? (!preview && w <= 900 ? 36 : 54) : 33;
                    for (let side = 0; side < 4; side++) {
                        plate.save();
                        plate.translate(x, y);
                        plate.rotate((side * Math.PI) / 2);
                        const world = (a, b) =>
                            [
                                [x + a, y + b],
                                [x - b, y + a],
                                [x - a, y - b],
                                [x + b, y - a],
                            ][side];
                        for (let lane = -6; lane <= 6; lane++) {
                            const k = Math.abs(lane),
                                s = Math.sign(lane);
                            const offset = (lane * (size - 12)) / 6;
                            const bend = size + 24 + (6 - k) * 8;
                            const endY =
                                offset + s * (k * 8 + (k > 2 ? 12 : 0));
                            const first = bend + Math.abs(endY - offset);
                            const end =
                                pitch / 2 -
                                8 -
                                rand() * Math.max(10, pitch / 2 - first - 20);
                            const trace = [
                                [size + 7, offset],
                                [bend, offset],
                                [first, endY],
                                [end, endY],
                            ];
                            const color = [
                                "#187ddd",
                                "#35d3ff",
                                "#2376da",
                                "#279af6",
                                "#69eaff",
                            ][Math.floor(rand() * 5)];
                            line(
                                plate,
                                trace,
                                color,
                                k % 3 === 0 ? 1.65 : 1.05,
                            );
                            pad(end, endY, k % 3 === 0 ? 4 : 2.6);
                            const [nx, ny] = world(end, endY);
                            nodes.push({
                                x: nx,
                                y: ny,
                                r: k % 3 === 0 ? 3.5 : 2,
                            });
                            if (k % 2 === 0)
                                edges.push(trace.map(([a, b]) => world(a, b)));
                            if (rand() > 0.55) {
                                plate.fillStyle = "#76eaff";
                                plate.fillRect(bend - 15, offset - 1.7, 8, 3.4);
                            }
                        }
                        // Shorter angled routes and test points fill the space between buses.
                        for (let k = 0; k < 8; k++) {
                            const start = 65 + k * 9;
                            const a = 122 - k * 7;
                            const shift = 40 + k * 2;
                            const end = pitch / 2 - 10 - rand() * 26;
                            const trace = [
                                [start, a - 12 - rand() * 16],
                                [start, a],
                                [start + shift, a + shift],
                                [start + shift, end],
                            ];
                            line(
                                plate,
                                trace,
                                k % 2 ? "#2369ce" : "#31befe",
                                k % 3 ? 1 : 1.8,
                            );
                            pad(start, trace[0][1], k % 3 ? 2.2 : 3.5);
                            pad(start + shift, end, 2.6);
                            edges.push(trace.map(([a, b]) => world(a, b)));
                        }
                        for (let k = 0; k < 5; k++) {
                            for (let l = 0; l < 3; l++)
                                dot(
                                    plate,
                                    pitch / 2 - 13 - k * 8,
                                    116 + l * 8,
                                    1.65,
                                    "#5acedf",
                                );
                        }
                        plate.restore();
                    }
                    chip(x, y, size, main);
                }
            }
        }
        function network() {
            const grid = 82;
            const rows = [];
            for (let j = -1; j <= Math.ceil(h / grid); j++) {
                const row = [];
                for (let i = -1; i <= Math.ceil(w / grid); i++) {
                    const node = {
                        x: (i + 0.12 + rand() * 0.8) * grid,
                        y: (j + 0.12 + rand() * 0.8) * grid,
                        r: rand() > 0.8 ? 5 : 1.6 + rand() * 1.8,
                    };
                    row.push(node);
                    nodes.push(node);
                }
                rows.push(row);
            }
            function connect(a, b) {
                const pair = [
                    [a.x, a.y],
                    [b.x, b.y],
                ];
                const length = Math.hypot(a.x - b.x, a.y - b.y);
                if (length > 166) return;
                line(
                    plate,
                    pair,
                    length < 90 ? "#4cceff" : "#236ee6",
                    length < 90 ? 1.25 : 0.85,
                );
                edges.push(pair);
            }
            rows.forEach((row, j) =>
                row.forEach((n, i) => {
                    if (i) connect(n, row[i - 1]);
                    if (j) connect(n, rows[j - 1][i]);
                    if (i && j) {
                        const a = row[i - 1],
                            b = rows[j - 1][i],
                            d = rows[j - 1][i - 1];
                        if (
                            Math.hypot(n.x - d.x, n.y - d.y) <
                            Math.hypot(a.x - b.x, a.y - b.y)
                        )
                            connect(n, d);
                        else connect(a, b);
                    }
                }),
            );
            for (const { x, y, r } of nodes) {
                bloom(plate, x, y, r * 6, "#1689ff", 0.65);
                dot(plate, x, y, r, "#c2f8ff");
                if (r > 4) {
                    dot(plate, x, y, r + 5, "#6edfff", 1.4);
                    dot(plate, x, y, r + 10, "#2365b7", 0.8);
                }
            }
        }
        function lattice() {
            for (let j = -1; j < h / 26 + 1; j++) {
                for (let i = -1; i < w / 30 + 1; i++) {
                    const x = (i + (j % 2) * 0.5) * 30,
                        y = j * 26;
                    if (Math.abs(x - cx) < 68 && Math.abs(y - cy) < 68)
                        continue;
                    const points = Array.from({ length: 7 }, (_, k) => [
                        x + 16 * Math.sin((k * tau) / 6),
                        y + 16 * Math.cos((k * tau) / 6),
                    ]);
                    line(plate, points, "#287bdf66", 0.7);
                    if (rand() < 0.12) {
                        plate.fillStyle = "#1253ae40";
                        plate.fill();
                    }
                }
            }
        }
        function build() {
            w = innerWidth;
            h = innerHeight;
            dpr = Math.min(devicePixelRatio, 2, Math.sqrt(4800000 / (w * h)));
            const stacked = w <= 760 && (h > 570 || h >= w);
            // Anchor the traces to the centre of the hero artwork in document coordinates.
            const dial =
                !preview &&
                document
                    .querySelector(".identity-orbit, .header-wave")
                    ?.getBoundingClientRect();
            cx = dial
                ? Math.round(dial.left + dial.width / 2)
                : Math.round(w * (stacked ? 0.5 : 0.71));
            cy = dial
                ? Math.round(dial.top + scrollY + dial.height / 2)
                : Math.round(h * (stacked ? 0.32 : 0.46));
            for (const ctx of [plate, base, light]) {
                ctx.canvas.width = Math.round(w * dpr);
                ctx.canvas.height = Math.round(h * dpr);
                ctx.scale(dpr, dpr);
                ctx.lineJoin = "round";
                ctx.lineCap = "round";
            }
            nodes = [];
            edges = [];
            dust = [];
            trails = [];
            pulses = [];
            seed = 53235;
            if (mode === "b") network();
            else {
                board(mode === "c");
                if (mode === "c") lattice();
            }
            for (let i = 0; i < (w * h) / 1100; i++) {
                const x = rand() * w,
                    y = rand() * h;
                dot(plate, x, y, rand() * 0.9 + 0.25, "#79c7ff");
                if (mode === "c")
                    dust.push({ x, y, s: rand(), phase: rand() * tau });
            }
            // A soft copy of the artwork provides bloom without blurring every animation frame.
            base.filter = "blur(5px)";
            base.drawImage(plate.canvas, 0, 0, w, h);
            base.filter = "none";
            plate.globalCompositeOperation = "lighter";
            plate.globalAlpha = 0.72;
            plate.drawImage(base.canvas, 0, 0, w, h);
            plate.globalAlpha = 1;
            plate.globalCompositeOperation = "source-over";
            base.clearRect(0, 0, w, h);
            base.globalAlpha = mode === "b" ? 0.12 : 0.092;
            base.drawImage(plate.canvas, 0, 0, w, h);
            base.globalAlpha = 1;
            if (guided) {
                pointer.x = target.x = cx;
                pointer.y = target.y = cy;
            }
            wake();
        }
        function wake() {
            if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
        }
        // Direct each travelling flash away from the click along the existing traces.
        function pulsePaths(x, y) {
            const distance = ([px, py]) => Math.hypot(px - x, py - y);
            return edges
                .map((path) => {
                    const start = distance(path[0]),
                        end = distance(path.at(-1));
                    return {
                        distance: Math.min(start, end),
                        path: start < end ? path : [...path].reverse(),
                    };
                })
                .sort((a, b) => a.distance - b.distance)
                .slice(0, mode === "a" ? 8 : 20);
        }
        function sendSignal(p, t, r) {
            for (const route of p.routes) {
                const age = t * 1150 - route.distance * 0.95;
                if (age < 0 || age > 570) continue;
                const opacity =
                    Math.sin((Math.PI * age) / 570) *
                    Math.min(1, r / (route.distance + 1));
                light.save();
                light.globalAlpha = opacity;
                light.setLineDash([34, 600]);
                light.lineDashOffset = 34 - age * 0.42;
                line(light, route.path, "#117bf3", 5);
                line(light, route.path, "#b8faff", 1.8);
                light.restore();
            }
        }
        function draw(now) {
            frame = 0;
            const dt = Math.max(0, Math.min(50, now - last));
            last = now;
            const still = reduced.matches || (!preview && guided);
            const [radius, power, delay, trail] = parameters;
            const r = radius * Math.min(1, Math.max(0.58, w / 840));
            if (preview && guided && !still) {
                target.x = cx + Math.sin(now / 1950) * r * 0.16;
                target.y = cy + Math.cos(now / 1560) * r * 0.1;
            }
            const follow = still || !delay ? 1 : 1 - Math.exp(-dt / delay);
            pointer.x += (target.x - pointer.x) * follow;
            pointer.y += (target.y - pointer.y) * follow;
            level = still
                ? Number(hovering)
                : Math.max(
                      0,
                      Math.min(
                          1,
                          level +
                              (hovering ? dt / 145 : -dt / Math.max(1, trail)),
                      ),
                  );
            const { x, y } = pointer;
            const tail = trails.at(-1);
            if (
                !still &&
                hovering &&
                trail &&
                (!tail || Math.hypot(tail.x - x, tail.y - y) > 15)
            ) {
                trails.push({ x, y, t: now });
                if (trails.length > 30) trails.shift();
            }
            trails = trails.filter((p) => !still && now - p.t < trail);
            pulses = pulses.filter((p) => now - p.t < (still ? 220 : 1150));
            const strength =
                level * (still ? 1 : 0.94 + 0.06 * Math.cos(now / 850));
            light.clearRect(0, 0, w, h);
            light.globalCompositeOperation = "source-over";
            for (const p of trails)
                bloom(
                    light,
                    p.x,
                    p.y,
                    r * 0.64,
                    "white",
                    0.15 * (1 - (now - p.t) / trail) ** 2,
                );
            const reveal = light.createRadialGradient(x, y, 0, x, y, r);
            reveal.addColorStop(0, "white");
            reveal.addColorStop(0.26, "#fffffff5");
            reveal.addColorStop(0.58, "#ffffff80");
            reveal.addColorStop(1, "#ffffff00");
            light.globalAlpha = strength;
            light.fillStyle = reveal;
            light.fillRect(x - r, y - r, r * 2, r * 2);
            light.globalAlpha = 1;
            for (const p of pulses) {
                const t = Math.max(0, now - p.t) / (still ? 220 : 1150);
                const distance = still ? 0 : r * 1.8 * (1 - (1 - t) ** 1.6);
                const ring = light.createRadialGradient(
                    p.x,
                    p.y,
                    Math.max(0, distance - 100),
                    p.x,
                    p.y,
                    distance + 28,
                );
                ring.addColorStop(0, "transparent");
                ring.addColorStop(0.78, "white");
                ring.addColorStop(1, "transparent");
                light.globalAlpha = 1 - t;
                light.fillStyle = ring;
                light.fillRect(0, 0, w, h);
                light.globalAlpha = 1;
            }
            light.globalCompositeOperation = "source-in";
            light.drawImage(plate.canvas, 0, 0, w, h);
            light.globalCompositeOperation = "lighter";
            bloom(light, x, y, r * 1.15, "#006bff", strength * 0.22);
            bloom(light, x, y, r * 0.42, "#008aff", strength * 0.19);
            for (const p of pulses) {
                const t = Math.max(0, now - p.t) / (still ? 220 : 1150);
                bloom(
                    light,
                    p.x,
                    p.y,
                    r * 0.42,
                    "#49dbff",
                    0.56 * (1 - t) ** 4,
                );
                if (!still) {
                    sendSignal(p, t, r);
                    const distance = r * 1.8 * (1 - (1 - t) ** 1.6);
                    dot(
                        light,
                        p.x,
                        p.y,
                        distance,
                        "rgba(64,190,255," + 0.35 * (1 - t) ** 3 + ")",
                        1.25,
                    );
                    for (const n of nodes) {
                        if (
                            Math.abs(
                                Math.hypot(n.x - p.x, n.y - p.y) - distance,
                            ) < 24
                        )
                            bloom(light, n.x, n.y, 18, "#87eeff", 1 - t);
                    }
                }
            }
            for (const n of nodes) {
                const proximity = 1 - Math.hypot(n.x - x, n.y - y) / (r * 0.65);
                if (proximity <= 0) continue;
                bloom(
                    light,
                    n.x,
                    n.y,
                    n.r * 5,
                    "#20acff",
                    proximity * strength,
                );
                if (proximity > 0.63)
                    dot(
                        light,
                        n.x,
                        n.y,
                        n.r * 0.66,
                        "rgba(194,249,255," + strength + ")",
                    );
            }
            if (!still && mode !== "a") {
                edges.forEach((path, i) => {
                    if (i % 3 === 0) return;
                    const t = (now / 1600 + i * 0.618) % 1;
                    const j = Math.floor(t * (path.length - 1)),
                        u = t * (path.length - 1) - j;
                    const [ax, ay] = path[j],
                        [bx, by] = path[j + 1];
                    const px = ax + (bx - ax) * u,
                        py = ay + (by - ay) * u;
                    const alpha =
                        (1 - Math.hypot(px - x, py - y) / r) *
                        strength *
                        Math.sin(t * Math.PI);
                    if (alpha <= 0) return;
                    bloom(light, px, py, 10, "#28caff", alpha);
                    dot(light, px, py, 1.9, "rgba(210,252,255," + alpha + ")");
                });
            }
            for (const p of dust) {
                const dx = x - p.x,
                    dy = y - p.y;
                const a = 1 - Math.hypot(dx, dy) / r;
                if (a <= 0) continue;
                const time = still ? 0 : now / 700 + p.phase;
                const attraction = still ? 0 : a * 0.38;
                const px = p.x + dx * attraction + Math.cos(time) * 6,
                    py = p.y + dy * attraction + Math.sin(time) * 7;
                dot(
                    light,
                    px,
                    py,
                    0.65 + p.s * 1.4,
                    "rgba(182,239,255," +
                        a * strength * (0.7 + 0.3 * Math.cos(time)) +
                        ")",
                );
            }
            light.canvas.style.opacity = Math.min(1, power / 100);
            light.canvas.style.filter =
                power > 100 ? "brightness(" + power + "%)" : "none";
            // Leave the settled glow on the canvas while a visitor reads or watches a video.
            if (
                (!still &&
                    (hovering
                        ? preview || now - lastInput < 1800
                        : level > 0)) ||
                pulses.length
            )
                wake();
        }

        function ignore(e) {
            return (
                preview &&
                e.target instanceof Element &&
                e.target.closest("button,section")
            );
        }
        function point(e) {
            if (!e.isPrimary || ignore(e)) return;
            lastInput = performance.now();
            if (guided || !level) {
                pointer.x = e.clientX;
                pointer.y = e.clientY;
            }
            guided = false;
            hovering = true;
            target.x = e.clientX;
            target.y = e.clientY;
            wake();
        }
        function leave() {
            hovering = false;
            guided = false;
            wake();
        }

        document.addEventListener("pointermove", point, passive);
        document.addEventListener(
            "pointerdown",
            (e) => {
                if (!e.isPrimary || e.button !== 0 || ignore(e)) return;
                point(e);
                if (reduced.matches) return;
                pulses.push({
                    x: e.clientX,
                    y: e.clientY,
                    t: performance.now(),
                    routes: pulsePaths(e.clientX, e.clientY),
                });
                if (pulses.length > 5) pulses.shift();
            },
            passive,
        );
        document.addEventListener(
            "pointerup",
            (e) => {
                if (e.pointerType === "touch" && e.isPrimary && !ignore(e))
                    leave();
            },
            passive,
        );
        document.addEventListener("pointercancel", leave, passive);
        document.documentElement.addEventListener(
            "pointerleave",
            (e) => {
                if (e.pointerType !== "touch") leave();
            },
            passive,
        );
        document.addEventListener(
            "visibilitychange",
            () => {
                if (document.hidden) {
                    cancelAnimationFrame(frame);
                    frame = 0;
                } else wake();
            },
            passive,
        );
        reduced.addEventListener("change", wake, passive);
        let resizeFrame;
        function scheduleBuild() {
            if (!mode || resizeFrame) return;
            resizeFrame = requestAnimationFrame(() => {
                resizeFrame = 0;
                build();
            });
        }
        const hero = preview
            ? null
            : document.querySelector(".showcase-story-hero");
        const observer = hero && new ResizeObserver(scheduleBuild);
        if (observer) observer.observe(hero);
        window.addEventListener("resize", scheduleBuild, passive);
        logo.addEventListener("load", scheduleBuild, passive);
        if (mode) scheduleBuild();
        return {
            configure(id, values) {
                parameters = values;
                if (mode !== id) {
                    mode = id;
                    guided = hovering = true;
                    level = 1;
                    build();
                } else wake();
            },
            dispose() {
                if (observer) observer.disconnect();
                controller.abort();
                cancelAnimationFrame(frame);
                cancelAnimationFrame(resizeFrame);
            },
        };
    }
    customElements.define("lynclave-circuit", CircuitField);
})();
