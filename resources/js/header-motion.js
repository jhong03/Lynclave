const traceDuration = 1420;

// Split horizontal and vertical travel between straight runs. Each D uses
// the same distance on both axes, keeping every diagonal at 45 degrees.
const traceRoutes = ["VDH", "HDV", "DHDV", "DVDH", "HDVDH", "VDHDV"];
let previousTrace;

function chooseTrace() {
    const key = "lynclave:last-trace";
    try {
        previousTrace = sessionStorage.getItem(key) || previousTrace;
    } catch {
        /* Storage can be disabled in private browsing. */
    }
    const choices = traceRoutes.filter((route) => route !== previousTrace);
    previousTrace = choices[Math.floor(Math.random() * choices.length)];
    try {
        sessionStorage.setItem(key, previousTrace);
    } catch {
        /* Replays can still use the in-memory value. */
    }
    return previousTrace;
}

function tracePoints(start, end, route) {
    const dx = start.x - end.x;
    const dy = start.y - end.y;
    const bevel = Math.min(Math.abs(dx), Math.abs(dy)) * 0.63;
    const runs = {
        H: [dx - Math.sign(dx) * bevel, 0],
        V: [0, dy - Math.sign(dy) * bevel],
        D: [Math.sign(dx) * bevel, Math.sign(dy) * bevel],
    };
    const points = [start];
    for (const step of route) {
        const [x, y] = runs[step];
        const count = route.split(step).length - 1;
        const last = points[points.length - 1];
        points.push({ x: last.x - x / count, y: last.y - y / count });
    }
    return points;
}

function createIntroMotion(intro, brand) {
    const target = brand.querySelector("img");
    const word = brand.querySelector("span");
    const navigation = brand.parentElement.querySelectorAll(
        ".company-nav, .svc-preferences",
    );
    const mark = intro.querySelector(".lynclave-intro-mark");
    const flame = mark.querySelector(".lynclave-ember");
    const label = mark.nextElementSibling;
    const bar = label.nextElementSibling;
    const hero = document.querySelector(".showcase-story-hero");
    const copy =
        hero?.querySelector(".identity-copy") ||
        document.querySelector(".showcase-main");
    let route;
    function newRoute() {
        route = chooseTrace();
        intro.dataset.trace = route;
    }
    const veil = document.createElement("div");
    veil.className = "motion-veil";
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    intro.prepend(veil, canvas);
    intro.classList.add("motion-stage");
    const tau = Math.PI * 2;
    const mix = (a, b, k) => a + (b - a) * k;
    const smooth = (a, b, t) => {
        const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
        return u * u * (3 - 2 * u);
    };
    const center = (el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        return { x: x + width / 2, y: y + height / 2, w: width, h: height };
    };
    let start, end, title, name, points, distance;
    function measure() {
        mark.style.transform = label.style.transform = "none";
        start = center(mark);
        end = center(target);
        title = center(label);
        name = center(word);
        const ratio = Math.min(devicePixelRatio || 1, 2);
        const width = Math.round(canvas.clientWidth * ratio);
        const height = Math.round(canvas.clientHeight * ratio);
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        points = tracePoints(start, end, route || traceRoutes[0]);
        distance = 0;
        for (let i = 1; i < points.length; i++) {
            const a = points[i - 1],
                b = points[i];
            b.length = Math.hypot(a.x - b.x, a.y - b.y);
            distance += b.length;
        }
    }
    function along(k) {
        let travel = distance * k;
        for (let i = 1; i < points.length; i++) {
            const a = points[i - 1],
                b = points[i];
            if (travel <= b.length && b.length > 0) {
                return {
                    x: mix(a.x, b.x, travel / b.length),
                    y: mix(a.y, b.y, travel / b.length),
                };
            }
            travel -= b.length;
        }
        return end;
    }
    function ring(p, r, colour, width = 1, a = 0, b = tau) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, a, b);
        ctx.strokeStyle = colour;
        ctx.lineWidth = width;
        ctx.stroke();
    }
    function trace(from, to, colour, lineWidth) {
        ctx.strokeStyle = colour;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        const first = along(from);
        ctx.moveTo(first.x, first.y);
        let progress = 0;
        for (const point of points.slice(1)) {
            progress += point.length / distance;
            if (progress > from && progress < to) ctx.lineTo(point.x, point.y);
        }
        const last = along(to);
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
    }
    function orbit(p, r, t) {
        ctx.globalAlpha = smooth(0, 0.14, t) * (1 - smooth(0.71, 0.97, t));
        ring(p, r, "#36b7fd99");
        for (let i = 0; i < 36; i++) {
            const a = (i * tau) / 36 + 2.6 * t;
            ring(
                p,
                r + 4,
                i % 3 ? "#399cec" : "#9dfaff",
                i % 3 ? 1.5 : 3,
                a,
                a + 0.027,
            );
        }
        ctx.shadowColor = "#199eff";
        ctx.shadowBlur = 8;
        for (let i = 0; i < 3; i++) {
            const a = (i * tau) / 3 - 4 * t;
            ring(p, r * 0.87, "#6aeeff", 1.8, a, a + 0.89);
            ring(p, r * 0.97, "#2780ff", 2.1, -a, -a + 0.49);
        }
        const arrival = smooth(0.75, 0.99, t);
        ctx.globalAlpha = Math.sin(arrival * Math.PI) * 0.92;
        ring(end, 12 + arrival * 17, "#4ccfff", 1.7);
    }
    function circuit(t, k) {
        const head = smooth(0.02, 0.55, t);
        const tail = smooth(0.24, 0.9, t);
        ctx.globalAlpha = smooth(0, 0.14, t) * (1 - smooth(0.78, 0.97, t));
        trace(tail, head, "#3294e5", 1.2);
        for (const p of points.slice(1)) {
            ring(p, 4, "#52cfff", 1.45);
        }
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#0082ff";
        trace(Math.max(0, head - 0.11), head, "#79ebff", 2.5);
        trace(Math.max(0, k - 0.16), k, "#91f8ff", 2.1);
    }
    function pulse(t, k) {
        for (const [point, s] of [
            [start, smooth(0.01, 0.46, t)],
            [end, smooth(0.6, 0.99, t)],
        ]) {
            ctx.globalAlpha = Math.sin(s * Math.PI);
            ring(point, point.w * (0.49 + 0.42 * s), "#77e9ff", 1.8);
            ring(point, point.w * (0.53 + 0.65 * s), "#2184ed", 1.2);
        }
        const pos = (u) => ({
            x: mix(start.x, end.x, u),
            y: mix(start.y, end.y, u * u),
        });
        const path = (u, width, color) => {
            const p = pos(u);
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            for (let j = 1; j <= 30; j++) {
                const q = pos(mix(u, k, j / 30));
                ctx.lineTo(q.x, q.y);
            }
            ctx.stroke();
        };
        ctx.globalAlpha = smooth(0.18, 0.33, t) * (1 - smooth(0.66, 0.81, t));
        ctx.lineCap = "round";
        ctx.shadowBlur = 16;
        ctx.shadowColor = "#0caaff";
        path(Math.max(0, k - 0.25), 4, "#0b72ff");
        path(Math.max(0, k - 0.14), 2, "#b1fbff");
        ring(pos(k), 3, "#f3ffff", 5);
    }
    function draw(t, variant = "C") {
        const glide = variant === "A",
            orbital = variant === "B",
            wired = variant === "C",
            signal = variant === "D";
        const k = signal
            ? smooth(0.24, 0.7, t)
            : wired
              ? smooth(0.16, 0.87, t)
              : smooth(0.06, 0.91, t);
        const p = wired
            ? along(k)
            : { x: mix(start.x, end.x, k), y: mix(start.y, end.y, k) };
        if (orbital)
            p.y -=
                Math.sin(k * Math.PI) * Math.min(116, (start.y - end.y) * 0.27);
        let w = mix(start.w, end.w, wired ? smooth(0.03, 0.58, t) : k);
        if (signal) {
            const shrink = smooth(0.02, 0.29, t),
                grow = smooth(0.65, 0.87, t);
            w = mix(start.w, 0, shrink) + end.w * grow;
            Object.assign(p, t < 0.5 ? start : end);
        }
        const fade = smooth(0.02, 0.24, t);
        bar.style.opacity = String(1 - fade);
        flame.style.setProperty(
            "opacity",
            String(1 - smooth(0.01, 0.19, t)),
            "important",
        );
        mark.style.transform = `translate3d(${p.x - start.x}px,${p.y - start.y}px,0) scale(${w / start.w})`;
        mark.style.filter = `drop-shadow(0 0 ${Math.sin(t * Math.PI) * 10}px #45c3ff77)`;
        const reveal = smooth(0.74, 0.96, t);
        if (glide) {
            const scale = mix(1, name.w / title.w, k);
            // Slide the name to the right before lifting it alongside the mark.
            const gap = name.x - end.x - (end.w + name.w) / 2;
            const x =
                p.x + smooth(0, 0.67, k) * ((w + title.w * scale) / 2 + gap);
            const y =
                p.y +
                mix(
                    ((title.y - start.y) * w) / start.w,
                    name.y - end.y,
                    smooth(0.4, 1, k),
                );
            label.style.transform = `translate3d(${x - title.x}px,${y - title.y}px,0) scale(${scale})`;
            label.style.opacity = String(1 - smooth(0.87, 0.98, t));
            word.style.opacity = String(smooth(0.87, 0.98, t));
            word.style.clipPath = "";
        } else {
            label.style.opacity = String(1 - fade);
            word.style.opacity = String(reveal);
            word.style.clipPath = `inset(0 ${100 * (1 - reveal)}% 0 0)`;
        }
        veil.style.opacity = String(1 - smooth(0.22, 0.81, t));
        for (const el of navigation)
            el.style.opacity = String(smooth(0.63, 0.94, t));
        copy.style.opacity = String(
            smooth(orbital || signal ? 0.43 : 0.63, 0.96, t),
        );
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        ctx.save();
        if (orbital) orbit(p, w * 0.65, t);
        if (wired) circuit(t, k);
        if (signal) pulse(t, k);
        ctx.restore();
    }
    function reset() {
        document.documentElement.classList.remove("motion-busy");
        word.style.removeProperty("opacity");
        word.style.removeProperty("clip-path");
        for (const el of navigation) el.style.removeProperty("opacity");
        copy.style.removeProperty("opacity");
    }
    return { measure, draw, reset, newRoute };
}
