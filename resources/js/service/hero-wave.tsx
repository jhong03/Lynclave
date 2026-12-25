import { memo, useEffect, useRef, useState } from "react";

// Each strand follows the original two Bézier segments. Moving the control
// points at slightly different phases lets the crests change shape and drift.
function curve(front: boolean, u: number, phase: number) {
    const rise = Math.sin(phase);
    const drift = (1 - Math.cos(phase)) / 2;
    const fold = Math.sin(phase * 2) * (u - 0.5);
    const points = front
        ? [
              -30,
              318 + 45 * u,
              195,
              158 - 45 * u + 14 * rise,
              285 - 25 * drift,
              579 - 212 * u + 29 * rise - 15 * fold,
              474 - 14 * rise,
              265 - 40 * u - 17 * drift,
              675 + 19 * rise,
              59 + 160 * u + 24 * rise + 16 * fold,
              820,
              175 - 120 * u - 16 * rise,
          ]
        : [
              -30,
              338 + 20 * u,
              165,
              405 - 130 * u - 9 * rise,
              208 + 26 * drift,
              173 - 195 * u - 27 * rise + 20 * fold,
              390 + 15 * rise,
              252 - 41 * u + 21 * drift,
              610 - 20 * rise,
              477 + 50 * u - 31 * rise - 18 * fold,
              810,
              80 + 60 * u + 14 * rise,
          ];
    const coords = points.map((value) => Math.round(value * 100) / 100);
    return (
        "M" +
        coords.slice(0, 2).join(" ") +
        " C" +
        coords.slice(2, 8).join(" ") +
        " S" +
        coords.slice(8).join(" ")
    );
}

function ribbon(front: boolean, animated: boolean) {
    const count = front ? 46 : 58;
    const steps = 24;
    return Array.from({ length: count }, (_, i) => {
        const u = i / (count - 1);
        const frames = Array.from({ length: animated ? steps : 1 }, (_, j) =>
            curve(front, u, (2 * Math.PI * j) / steps),
        );
        frames.push(frames[0]);
        return (
            <path
                key={i}
                d={frames[0]}
                opacity={front ? 0.27 + 0.54 * u : 0.17 + 0.5 * u}
                strokeWidth={front ? (i % 12 ? 0.85 : 1.5) : i % 9 ? 0.7 : 1.25}
            >
                {animated && (
                    <animate
                        attributeName="d"
                        values={frames.join(";")}
                        dur={front ? "17s" : "13s"}
                        repeatCount="indefinite"
                    />
                )}
            </path>
        );
    });
}

// SVG interpolates the paths without updating React on every frame.
export const HeroWave = memo(function HeroWave() {
    const [animated, setAnimated] = useState(false);
    const wave = useRef<SVGSVGElement>(null);
    useEffect(() => {
        const svg = wave.current!;
        const reduced = matchMedia("(prefers-reduced-motion: reduce)");
        let visible = false;
        function sync() {
            if (visible && !document.hidden && !reduced.matches) {
                setAnimated(true);
                svg.unpauseAnimations();
            } else {
                svg.pauseAnimations();
                if (reduced.matches) svg.setCurrentTime(0);
            }
        }
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
        });
        observer.observe(svg);
        reduced.addEventListener("change", sync);
        document.addEventListener("visibilitychange", sync);
        sync();
        return () => {
            observer.disconnect();
            reduced.removeEventListener("change", sync);
            document.removeEventListener("visibilitychange", sync);
        };
    }, []);
    return (
        <svg
            ref={wave}
            className="header-wave"
            viewBox="0 0 720 520"
            preserveAspectRatio="none"
            aria-hidden="true"
        >
            <defs>
                <linearGradient id="lynx-blue">
                    <stop stopColor="#1763ff" />
                    <stop offset=".43" stopColor="#62dbff" />
                    <stop offset=".65" stopColor="#176cff" />
                    <stop offset="1" stopColor="#48b8fa" />
                </linearGradient>
                <linearGradient id="lynx-ice">
                    <stop stopColor="#1689ff" />
                    <stop offset=".46" stopColor="#3a9fff" />
                    <stop offset=".74" stopColor="#99fbff" />
                    <stop offset="1" stopColor="#2684ff" />
                </linearGradient>
                <radialGradient id="lynx-light">
                    <stop stopColor="#007aff" stopOpacity=".27" />
                    <stop offset="1" stopColor="#0065dc" stopOpacity="0" />
                </radialGradient>
            </defs>
            <ellipse
                cx="464"
                cy="247"
                rx="353"
                ry="228"
                fill="url(#lynx-light)"
            />
            <g fill="#9fefff">
                {Array.from({ length: 235 }, (_, index) => {
                    const i = index + 1;
                    return (
                        <circle
                            key={i}
                            cx={((i * 389.1) % 720).toFixed(1)}
                            cy={(
                                260 +
                                Math.sin(i * 14.2) * Math.cos(i * 6.03) * 191
                            ).toFixed(2)}
                            r={i % 17 === 0 ? 1.9 : i % 6 === 0 ? 1.1 : 0.62}
                            opacity={(0.19 + (i % 7) * 0.105).toFixed(3)}
                        />
                    );
                })}
            </g>
            <g fill="none" stroke="url(#lynx-blue)">
                {ribbon(false, animated)}
            </g>
            <g fill="none" stroke="url(#lynx-ice)">
                {ribbon(true, animated)}
            </g>
        </svg>
    );
});
