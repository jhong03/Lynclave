(() => {
    // Inertia restores its own saved offset after mounting. Reset this entry
    // before it boots, leaving first visits and Back/Forward navigation alone.
    if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
        history.scrollRestoration = "manual";
        history.replaceState(
            { ...history.state, documentScrollPosition: { top: 0, left: 0 } },
            "",
            location.pathname + location.search,
        );
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    const intro = document.getElementById("lynclave-intro");
    // Page navigation, history traversal and tab selection must not replay it.
    if (performance.getEntriesByType("navigation")[0]?.type !== "reload") {
        intro?.remove();
        return;
    }
    const logo = intro.querySelector("img");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const duration = 3000;
    const fillTime = 280;
    let shownAt, timer, frame, motion;

    function dismiss() {
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        listeners.abort();
        motion?.reset();
        intro.remove();
    }

    function fade() {
        intro.dataset.exiting = "";
        timer = setTimeout(dismiss, 350);
    }

    function transition() {
        const brand = document.querySelector(".company-header .svc-brand");
        const target = brand?.querySelector("img");
        const box = target?.getBoundingClientRect();
        // A direct link or a visitor scrolling during load can hide the header.
        if (
            target?.naturalWidth &&
            box.width &&
            box.top >= 0 &&
            box.bottom <= innerHeight
        ) {
            motion = createIntroMotion(intro, brand);
            motion?.newRoute();
        }
        if (!motion) {
            timer = setTimeout(
                fade,
                Math.max(0, shownAt + duration - fillTime - performance.now()),
            );
            return;
        }

        document.documentElement.classList.add("motion-busy");
        let dirty = true;
        const invalidate = () => {
            dirty = true;
        };
        window.addEventListener("resize", invalidate, options);
        window.addEventListener("scroll", invalidate, options);
        const start = performance.now();
        // A busy browser can deliver the timer late. Use the remaining
        // budget, keeping a visible handoff even after a very slow load.
        const flightTime = Math.min(
            traceDuration,
            Math.max(750, shownAt + duration - start),
        );
        function animate(now) {
            if (!target.isConnected) {
                dismiss();
                return;
            }
            if (dirty) {
                motion.measure();
                dirty = false;
            }
            // Even if a slow refresh skips frames, paint the exact landing
            // before handing off to the stationary header image.
            const progress = Math.min(1, (now - start) / flightTime);
            motion.draw(progress);
            frame = requestAnimationFrame(progress === 1 ? dismiss : animate);
        }
        timer = setTimeout(dismiss, flightTime + 500);
        animate(start);
    }

    function schedule() {
        if (shownAt === undefined || intro.dataset.progress !== "ready") return;
        // The flight is part of the three seconds. A late mount still gets
        // the final progress fill before the mark leaves the loading screen.
        timer = setTimeout(
            transition,
            Math.max(
                fillTime,
                shownAt + duration - traceDuration - performance.now(),
            ),
        );
    }

    function show() {
        if (reduced.matches || !logo.naturalWidth) {
            dismiss();
            return;
        }
        if (intro.dataset.progress !== "ready") intro.dataset.progress = "logo";
        intro.hidden = false;
        shownAt = performance.now();
        schedule();
    }

    if (reduced.matches) return dismiss();
    reduced.addEventListener("change", dismiss, options);
    logo.addEventListener("error", dismiss, options);
    intro.addEventListener(
        "animationend",
        (event) => {
            if (
                event.target === intro &&
                event.animationName === "lynclave-ember-exit"
            )
                dismiss();
        },
        options,
    );
    document.addEventListener(
        "lynclave:showcase-ready",
        () => {
            intro.dataset.progress = "ready";
            schedule();
        },
        { ...options, once: true },
    );
    if (logo.complete) show();
    else logo.addEventListener("load", show, options);
})();
