// Standalone design study. Open the HTML directly or serve it through Vite.
(() => {
    const $ = (selector) => document.querySelector(selector);
    const modes = {
        a: [
            "Stealth Circuit",
            "Fine traces light up beneath your cursor and fade gently in its wake.",
            [320, 95, 70, 500],
        ],
        b: [
            "Reactive Network",
            "Nearby nodes wake up and pass signals along their connections.",
            [300, 100, 100, 750],
        ],
        c: [
            "Hybrid Intelligence",
            "Particles drift toward the glow as pulses travel across a layered circuit board.",
            customElements.get("lynclave-circuit").hybridPreset,
        ],
    };
    const tabs = [...document.querySelectorAll("nav button")];
    const controls = [...document.querySelectorAll("input")];
    const settings = Object.fromEntries(
        Object.entries(modes).map(([id, values]) => [id, [...values[2]]]),
    );
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const touch = matchMedia("(pointer: coarse)");
    let mode;
    function updateSettings() {
        controls.forEach((control, i) => {
            control.value = settings[mode][i];
            control.previousElementSibling.value =
                control.value + [" px", "%", " ms", " ms"][i];
            control.disabled = reduced.matches && i >= 2;
        });
        $("#reduced").hidden = !reduced.matches;
        $("#hint").textContent = touch.matches
            ? reduced.matches
                ? "Touch to reveal"
                : "Drag to reveal · Tap to pulse"
            : reduced.matches
              ? "Move to reveal"
              : "Move to reveal · Click to pulse";
        $("#field").configure(mode, settings[mode]);
    }
    controls.forEach((control, i) =>
        control.addEventListener("input", () => {
            settings[mode][i] = Number(control.value);
            updateSettings();
        }),
    );
    $("#reset").onclick = () => {
        settings[mode] = [...modes[mode][2]];
        updateSettings();
    };
    function panel(open) {
        $("#settings").hidden = !open;
        $("#tune").setAttribute("aria-expanded", String(open));
    }
    $("#tune").onclick = () => panel($("#settings").hidden);
    function focusMode() {
        panel(false);
        const clean = document.body.classList.toggle("clean");
        $("#focus").title = clean ? "Show controls (H)" : "Hide controls (H)";
        $("#focus").setAttribute(
            "aria-label",
            clean ? "Show controls" : "Hide controls",
        );
        $("#focus svg path").setAttribute(
            "d",
            clean
                ? "M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"
                : "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
        );
    }
    $("#focus").onclick = focusMode;
    function choose(id) {
        if (!Object.hasOwn(modes, id)) id = "a";
        mode = id;
        const index = Object.keys(modes).indexOf(mode);
        $("#number").textContent = "0" + (index + 1) + " / 03";
        $("h1").textContent = modes[id][0];
        $("#description").textContent = modes[id][1];
        tabs.forEach((tab) =>
            tab.setAttribute("aria-pressed", String(tab.dataset.mode === id)),
        );
        updateSettings();
    }
    function select(id) {
        history.replaceState(null, "", "#" + id);
        choose(id);
    }
    tabs.forEach((tab) => (tab.onclick = () => select(tab.dataset.mode)));
    window.addEventListener("hashchange", () => choose(location.hash.slice(1)));
    window.addEventListener("keydown", (e) => {
        if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
        if (e.key === "Escape") {
            if (!$("#settings").hidden) {
                panel(false);
                $("#tune").focus();
            } else if (document.body.classList.contains("clean")) focusMode();
        }
        if (e.key.toLowerCase() === "h") focusMode();
        if (["1", "2", "3"].includes(e.key))
            select(tabs[Number(e.key) - 1].dataset.mode);
    });
    document.addEventListener("pointerdown", (e) => {
        if (!e.target.closest("section,#tune")) panel(false);
    });
    reduced.addEventListener("change", updateSettings);
    touch.addEventListener("change", updateSettings);
    choose(location.hash.slice(1));
})();
