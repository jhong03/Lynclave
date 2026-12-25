// Local comparison player. All effects use the same seekable 0..1 clock.
(() => {
    const intro = document.getElementById("lynclave-intro");
    const panel = document.getElementById("motion-review");
    const logo = intro.querySelector("img");
    const variants = [...panel.querySelectorAll("[data-motion]")];
    const replay = panel.querySelector("[data-replay]");
    const slow = panel.querySelector("[data-slow]");
    const slider = panel.querySelector("input");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    intro.hidden = reduced.matches;
    const originTime = performance.now();
    const header = panel.hasAttribute("data-header");
    const lengths = header
        ? { A: 1020, B: 1240, C: traceDuration, D: 1260 }
        : { A: 900, B: orbitDuration, C: 1160, D: 1250 };
    let option = "B",
        dial,
        motion,
        t = 0,
        frame,
        holding,
        previous,
        running = false,
        speed = 1;
    let target;
    const controls = panel.querySelectorAll("button,input");
    controls.forEach((el) => (el.disabled = true));
    function select(key) {
        option = key;
        for (const button of variants)
            button.setAttribute(
                "aria-pressed",
                String(button.dataset.motion === option),
            );
    }
    const initial = location.hash.slice(1).toUpperCase();
    select(Object.hasOwn(lengths, initial) ? initial : header ? "C" : "B");
    function trail({ p, t, start, ctx, path, turn, smooth }) {
        const strength = smooth(0.07, 0.25, t) * (1 - smooth(0.72, 1, t));
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let j = 0; j < 3; j++) {
            const line = ctx.createLinearGradient(start.x, start.y, p.x, p.y);
            line.addColorStop(0, "#1466ed00");
            line.addColorStop(0.65, "#217cffaa");
            line.addColorStop(1, "#7dffff");
            ctx.strokeStyle = line;
            ctx.lineWidth = j === 1 ? 2.4 : 1.2;
            ctx.shadowBlur = 9;
            ctx.shadowColor = "#198fff";
            ctx.globalAlpha = strength;
            ctx.beginPath();
            for (let i = 0; i <= 50; i++) {
                const age = i / 50;
                const q = path(t - age * 0.39);
                ctx.lineTo(
                    q.x + (j - 1) * age * 28,
                    q.y + (j - 1) * Math.sin(age * 5) * 16,
                );
            }
            ctx.stroke();
        }
        for (let i = 1; i <= 80; i++) {
            const age = (i * 0.618 + t * 1.75) % 1;
            const q = path(t - age * 0.42);
            ctx.globalAlpha = strength * (1 - age);
            ctx.fillStyle = i % 3 ? "#77ebff" : "#397fff";
            ctx.beginPath();
            ctx.arc(
                q.x + Math.sin(i * 33) * age * 42,
                q.y + Math.cos(i * 7) * age * 56,
                0.7 + (i % 4) * 0.45,
                0,
                turn,
            );
            ctx.fill();
        }
        ctx.restore();
    }
    function iris({ p, t, ctx, smooth, veil, arc, mix, turn }) {
        const edge = Math.hypot(
            Math.max(innerWidth - p.x, p.x),
            Math.max(innerHeight - p.y, p.y),
        );
        const radius = mix(0, edge + 25, Math.pow(smooth(0.03, 0.98, t), 1.9));
        veil.style.maskImage =
            "radial-gradient(circle at " +
            p.x +
            "px " +
            p.y +
            "px, transparent " +
            radius +
            "px, black " +
            (radius + 6) +
            "px)";
        ctx.globalAlpha = smooth(0.05, 0.32, t) * (1 - smooth(0.76, 1, t));
        ctx.shadowColor = "#39ceff";
        ctx.shadowBlur = 15;
        arc(p.x, p.y, radius, 0, turn, "#7ce8ff", 2);
        arc(p.x, p.y, radius + 12, 0, turn, "#319cff80", 1);
    }
    function draw(value) {
        t = Math.max(0, Math.min(1, value));
        slider.value = String(Math.round(t * 1000));
        motion.draw(
            t,
            option,
            header ? undefined : { C: trail, D: iris }[option],
        );
        if (t === 1) finish();
    }
    function stop() {
        cancelAnimationFrame(frame);
        clearTimeout(holding);
        running = false;
    }
    function finish() {
        stop();
        motion?.reset();
        intro.hidden = true;
        t = 1;
        slider.value = "1000";
    }
    function prepare() {
        stop();
        if (!motion || !target?.isConnected) return false;
        root.classList.add("motion-busy");
        window.scrollTo({ top: 0, behavior: "instant" });
        intro.hidden = false;
        motion.measure();
        return true;
    }
    function tick(now) {
        if (!running) return;
        const delta = Math.max(0, now - previous);
        previous = now;
        draw(t + (delta * speed) / lengths[option]);
        if (running) frame = requestAnimationFrame(tick);
    }
    function play(hold = 450) {
        if (header && option === "C") motion?.newRoute();
        if (!prepare()) return;
        draw(0);
        holding = setTimeout(() => {
            running = true;
            previous = performance.now();
            frame = requestAnimationFrame(tick);
        }, hold);
    }
    for (const button of variants)
        button.onclick = () => {
            select(button.dataset.motion);
            history.replaceState(history.state, "", "#" + option);
            play();
        };
    window.addEventListener("hashchange", () => {
        const variant = location.hash.slice(1).toUpperCase();
        if (Object.hasOwn(lengths, variant)) {
            select(variant);
            play();
        }
    });
    replay.onclick = () => play();
    slow.onclick = () => {
        speed = speed === 1 ? 0.5 : 1;
        slow.setAttribute("aria-pressed", String(speed !== 1));
        if (!running) play();
    };
    slider.oninput = () => {
        const pos = Number(slider.value) / 1000;
        if ((!intro.hidden && motion) || prepare()) {
            stop();
            draw(pos);
        }
    };
    window.addEventListener("resize", () => {
        if (!intro.hidden && motion && target?.isConnected) {
            motion.measure();
            draw(t);
        }
    });
    reduced.addEventListener("change", finish);
    document.addEventListener("inertia:navigate", () => {
        if (
            location.pathname !== "/" ||
            new URLSearchParams(location.search).get("intro") !==
                (header ? "header" : "preview")
        ) {
            finish();
            panel.remove();
            intro.remove();
        }
    });
    logo.decode()
        .then(() => {
            if (intro.dataset.progress !== "ready")
                intro.dataset.progress = "logo";
        })
        .catch(finish);
    document.addEventListener(
        "lynclave:showcase-ready",
        async () => {
            dial = document.querySelector(
                header ? ".company-header .svc-brand" : ".identity-orbit",
            );
            target = dial?.querySelector("img");
            if (!target) {
                finish();
                return;
            }
            await Promise.allSettled([
                target.decode(),
                logo.decode(),
                document.fonts.ready,
            ]);
            if (!intro.isConnected) return;
            motion = createIntroMotion(intro, dial);
            if (!motion) return finish();
            intro.dataset.progress = "ready";
            controls.forEach((el) => (el.disabled = false));
            if (reduced.matches) {
                finish();
                return;
            }
            play(
                Math.max(
                    280,
                    3000 - lengths[option] - (performance.now() - originTime),
                ),
            );
        },
        { once: true },
    );
})();
