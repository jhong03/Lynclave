// Shared by the homepage and local motion study. Measure both logos before
// applying transforms so the final frame matches the responsive hero exactly.
const orbitDuration = 1240;
function createIntroMotion(intro, dial) {
    const target = dial.querySelector("img");
    const copy = dial.parentElement.querySelector(".identity-copy");
    const mark = intro.querySelector(".lynclave-intro-mark");
    const logo = mark.querySelector("img");
    const ember = mark.querySelector(".lynclave-ember");
    const label = mark.nextElementSibling;
    const bar = label.nextElementSibling;
    const root = document.documentElement;
    const veil = document.createElement("div");
    veil.className = "motion-veil";
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const white = logo.cloneNode();
    white.classList.add("motion-light");
    mark.append(white);
    intro.prepend(veil, canvas);
    intro.classList.add("motion-stage");
    const clamp = (n) => Math.max(0, Math.min(1, n));
    const smooth = (a, b, t) => {
        const u = clamp((t - a) / (b - a));
        return u * u * (3 - 2 * u);
    };
    const mix = (a, b, t) => a + (b - a) * t;
    const turn = 2 * Math.PI;
    let start, end, targetWidth, t, option;
    function measure() {
        mark.style.transform = "none";
        dial.style.transform = "";
        const a = logo.getBoundingClientRect(),
            b = target.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.round(canvas.clientWidth * dpr);
        const height = Math.round(canvas.clientHeight * dpr);
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        start = { x: a.x + a.width / 2, y: a.y + a.height / 2, w: a.width };
        end = { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width };
        targetWidth = dial.getBoundingClientRect().width;
    }
    function path(u) {
        const curved = option === "C";
        const k = smooth(0.08, curved ? 0.86 : 0.93, u);
        const lift = Math.sin(k * Math.PI);
        const mobile = Math.abs(end.x - start.x) < 40;
        return {
            x:
                mix(start.x, end.x, k) +
                (curved && mobile ? lift * innerWidth * 0.14 : 0),
            y:
                mix(start.y, end.y, k) -
                (curved && !mobile
                    ? lift * Math.min(innerHeight * 0.135, 144)
                    : 0),
            width:
                mix(start.w, end.w, k) *
                (1 +
                    lift * (option === "D" ? 0.26 : option === "B" ? 0.08 : 0)),
        };
    }
    function arc(x, y, r, a, b, color, width) {
        if (r <= 0) return;
        ctx.beginPath();
        ctx.arc(x, y, r, a, b);
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.stroke();
    }
    function orbit(p) {
        const r = p.width * mix(0.63, 0.92, smooth(0, 0.85, t));
        ctx.save();
        ctx.globalAlpha = smooth(0, 0.19, t) * (1 - smooth(0.62, 0.99, t));
        ctx.translate(p.x, p.y);
        ctx.rotate(2.8 * t);
        arc(0, 0, r, 0, turn, "#41dfff66", 1);
        for (let j = 0; j < 60; j++) {
            ctx.rotate(turn / 60);
            ctx.fillStyle = j % 5 ? "#4796c0" : "#a1f6ff";
            ctx.fillRect(r + 5, 0, j % 5 ? 3 : 9, 1.4);
        }
        ctx.shadowBlur = 9;
        ctx.shadowColor = "#28cfff";
        for (let j = 0; j < 3; j++) {
            const a = (turn * j) / 3;
            arc(0, 0, r * 0.91, a, a + 0.95, "#73ebff", 2);
            arc(0, 0, r * 0.78, a - 5 * t, a + 0.38 - 5 * t, "#3588f8", 2.5);
        }
        ctx.restore();
        // Send one fine wave into the outer tick marks on arrival.
        const hit = smooth(0.66, 1, t);
        ctx.globalAlpha = Math.sin(hit * Math.PI);
        arc(
            end.x,
            end.y,
            targetWidth * (0.23 + hit * 0.29),
            0,
            turn,
            "#98efff",
            1.6,
        );
    }
    function draw(value, variant = "B", paint) {
        t = clamp(value);
        option = variant;
        const p = path(t);
        const fade = smooth(0.01, 0.25, t);
        label.style.opacity = bar.style.opacity = String(1 - fade);
        label.style.transform = bar.style.transform =
            "translateY(" + fade * 12 + "px)";
        // Fade outside the pulsing keyframes, including during a slow replay.
        const flame = 1 - smooth(0.03, option === "C" ? 0.66 : 0.3, t);
        if (flame === 1) ember.style.removeProperty("opacity");
        else ember.style.setProperty("opacity", String(flame), "important");
        mark.style.transform =
            "translate3d(" +
            (p.x - start.x) +
            "px," +
            (p.y - start.y) +
            "px,0) scale(" +
            p.width / start.w +
            ")";
        const night = root.classList.contains("dark");
        const bright = smooth(0.09, 0.35, t);
        white.style.opacity = String(bright);
        logo.style.opacity = night ? "1" : String(1 - bright);
        const glow = Math.sin(Math.PI * t);
        mark.style.filter =
            "drop-shadow(0 0 " +
            glow * 17 +
            "px rgba(64,206,255," +
            0.42 * glow +
            "))";
        veil.style.maskImage = "";
        veil.style.opacity = String(
            option === "D" ? 1 : 1 - smooth(0.15, 0.84, t),
        );
        // In the stacked layout, wait for the ring to clear the headline.
        if (copy) {
            copy.style.opacity =
                Math.abs(end.x - start.x) < 40
                    ? String(smooth(0.59, 0.88, t))
                    : "";
        }
        const dock = smooth(0.48, 0.97, t);
        dial.style.setProperty("--dock", String(dock));
        dial.style.transform =
            "scale(" + mix(option === "B" ? 1.32 : 0.9, 1, dock) + ")";
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        ctx.save();
        if (option === "B") orbit(p);
        else paint?.({ p, t, start, ctx, path, turn, smooth, veil, arc, mix });
        ctx.restore();
    }
    function reset() {
        copy?.style.removeProperty("opacity");
        root.classList.remove("motion-busy");
        dial.style.removeProperty("--dock");
        dial.style.removeProperty("transform");
    }
    return { measure, draw, reset };
}
