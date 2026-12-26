import {
    ArrowDown,
    Atom,
    Orbit,
    ClipboardCheck,
    ClipboardList,
    FileText,
    UserRound,
} from "lucide-react";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { HeroWave } from "./hero-wave";
import { companyCopy } from "./company-copy";
import type { Locale } from "./i18n";
import {
    educationProjects,
    showcaseCopy,
    type EducationProject,
    type Story,
} from "./showcase-copy";
import { secondsPerScene, useShowcaseVideo } from "./use-showcase-video";

const icons = [ClipboardList, UserRound, ClipboardCheck, FileText];
// Still frames after the form, assignment, checklist and report actions.
const chapterPreviews = [4.96, 8.2, 14.65, 19.95];
const copy = {
    en: {
        heading: "Intelligence,",
        highlight: "Engineered.",
        intro: "Lynclave builds intelligent software, automation and digital products for businesses and individuals. See how a service request becomes a finished report.",
        explore: "Follow a work order",
        story: "From request to service report",
        job: "Office air-conditioning service",
        instruction: "Scroll to advance the demo",
        finished: "Explore industry workflows",
        ready: "Report ready",
        choose: "Select a chapter to view it",
        steps: [
            [
                "Create a work order",
                "The dispatcher creates a work order and enters the job title, service site and category.",
            ],
            [
                "Assign a technician",
                "The dispatcher confirms a time and assigns a technician.",
            ],
            [
                "Complete the checklist",
                "The technician records the inspection and adds supporting evidence.",
            ],
            [
                "Generate the report",
                "The completed visit is available as a downloadable PDF service report.",
            ],
        ],
    },
    ms: {
        heading: "Kecerdasan",
        highlight: "Terancang.",
        intro: "Lynclave membangunkan perisian pintar, automasi dan produk digital untuk perniagaan dan individu. Ikuti proses daripada permintaan servis hingga laporan siap.",
        explore: "Ikuti arahan kerja",
        story: "Daripada permintaan kepada laporan servis",
        job: "Servis penyaman udara pejabat",
        instruction: "Tatal untuk meneruskan demo",
        finished: "Terokai aliran kerja industri",
        ready: "Laporan sedia",
        choose: "Pilih peringkat untuk melihatnya",
        steps: [
            [
                "Buat arahan kerja",
                "Penyelaras membuka arahan kerja dan mengisi tajuk, lokasi dan kategori servis.",
            ],
            [
                "Tugaskan juruteknik",
                "Penyelaras mengesahkan masa dan menugaskan juruteknik.",
            ],
            [
                "Lengkapkan senarai semak",
                "Juruteknik merekodkan pemeriksaan dan menambah bukti sokongan.",
            ],
            [
                "Jana laporan",
                "Laporan servis PDF untuk lawatan yang selesai boleh dimuat turun.",
            ],
        ],
    },
    "zh-Hans": {
        instruction: "滚动以推进演示",
        finished: "探索行业工作流程",
        ready: "报告已就绪",
        choose: "选择步骤查看演示",
        heading: "智能科技，",
        highlight: "匠心打造。",
        intro: "Lynclave 为企业和个人开发智能软件、自动化方案和数字产品。跟随一次上门服务，看看服务请求如何转化为完整报告。",
        explore: "查看工单流程",
        story: "从服务请求到服务报告",
        job: "办公室空调维护",
        steps: [
            ["创建工单", "调度员创建工单，填写工作标题、服务地点和类别。"],
            ["指派技术员", "调度员确认时间并指派技术员。"],
            ["完成检查清单", "技术员记录检查结果并附上凭证。"],
            ["生成报告", "上门服务完成后，可下载 PDF 服务报告。"],
        ],
    },
};

function openShowcase(
    event: MouseEvent<HTMLAnchorElement>,
    select: () => void,
) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
    event.preventDefault();
    select();
    if (window.location.hash === "#workflows") {
        document.getElementById("workflows")?.scrollIntoView();
    } else {
        window.location.hash = "workflows";
    }
}

export function ShowcaseStory({
    locale,
    selectStory,
    selectProject,
    previewOrbit,
}: {
    previewOrbit: boolean;
    locale: Locale;
    selectStory: (story: Story) => void;
    selectProject: (project: EducationProject) => void;
}) {
    const content = copy[locale];
    const [active, setActive] = useState(0);
    const [complete, setComplete] = useState(false);
    const track = useRef<HTMLDivElement>(null);
    const board = useRef<HTMLDivElement>(null);
    const video = useRef<HTMLVideoElement>(null);
    const targetTime = useRef(0);
    const { source, failed, setFailed } = useShowcaseVideo("work-order");

    function seekFrame(element: HTMLVideoElement) {
        if (element.seeking || !element.seekable.length) return;
        const target = Math.min(targetTime.current, element.duration - 0.05);
        if (Math.abs(element.currentTime - target) >= 0.02) {
            element.currentTime = target;
        }
    }

    useEffect(() => {
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const timeline = track.current;
        const panel = board.current;
        if (!timeline || !panel) return;
        const count = timeline.children.length;
        let frame = 0;
        let previousTime = 0;
        let destination = 0;

        function render(time: number) {
            if (!panel) return;
            frame = 0;
            // Interpolate wheel detents, but let chapter links and large jumps land immediately.
            const elapsed = Math.min(32, time - previousTime);
            previousTime = time;
            const distance = destination - targetTime.current;
            const animate =
                !motion.matches &&
                Math.abs(distance) > 0.025 &&
                Math.abs(distance) < secondsPerScene * 0.75;
            targetTime.current = animate
                ? destination - distance * Math.exp(-elapsed / 64)
                : destination;
            const position = targetTime.current / secondsPerScene;
            const index = Math.min(count - 1, Math.floor(position));
            setActive(index);
            setComplete(
                motion.matches ? index === count - 1 : position >= count,
            );
            panel.style.setProperty(
                "--story-progress",
                String((motion.matches ? index + 1 : position) / count),
            );
            if (video.current) seekFrame(video.current);
            if (animate) frame = window.requestAnimationFrame(render);
        }

        function update() {
            if (!panel || !timeline) return;
            const range = timeline.getBoundingClientRect();
            const start = parseFloat(
                getComputedStyle(timeline).scrollMarginTop,
            );
            // A chapter starts exactly where its native fragment link lands.
            const progress = motion.matches
                ? Math.floor(targetTime.current / secondsPerScene) / count
                : Math.min(
                      1,
                      Math.max(
                          0,
                          (start - range.top + 0.75) /
                              Math.max(1, range.height),
                      ),
                  );
            const position = progress * count;
            const index = Math.min(count - 1, Math.floor(position));
            destination = motion.matches
                ? chapterPreviews[index]
                : position * secondsPerScene;
            if (!frame) frame = window.requestAnimationFrame(render);
        }
        const observer = new ResizeObserver(update);
        observer.observe(timeline);
        observer.observe(panel);
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        motion.addEventListener("change", update);
        return () => {
            observer.disconnect();
            window.cancelAnimationFrame(frame);
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
            motion.removeEventListener("change", update);
        };
    }, [locale]);

    return (
        <div className="showcase-story">
            <section
                className="showcase-story-hero"
                aria-labelledby="showcase-story-intro"
            >
                <div className="showcase-story-grid" aria-hidden="true" />
                {previewOrbit ? (
                    <div className="identity-orbit" aria-hidden="true">
                        <div />
                        <img
                            src="/brand/lynclave-lynx.webp"
                            width="256"
                            height="256"
                            alt=""
                        />
                    </div>
                ) : (
                    <HeroWave />
                )}
                <div className="identity-copy">
                    <span className="company-eyebrow">
                        {companyCopy[locale].location}
                    </span>
                    <h1 id="showcase-story-intro">
                        {content.heading} <span>{content.highlight}</span>
                    </h1>
                    <p>{content.intro}</p>
                    <div className="showcase-story-actions">
                        <a className="svc-button primary" href="/contact">
                            {companyCopy[locale].contact}
                            <ArrowDown size={16} aria-hidden />
                        </a>
                        <a className="svc-button" href="#work-order-story">
                            {content.explore}
                            <ArrowDown size={16} aria-hidden />
                        </a>
                        <a className="svc-button" href="#workflows">
                            {showcaseCopy[locale].watch}
                        </a>
                    </div>
                    <nav
                        className="showcase-story-links"
                        aria-label={showcaseCopy[locale].workflows}
                    >
                        {(["cafe", "beauty", "service"] as const).map(
                            (story) => (
                                <a
                                    key={story}
                                    href={`/?industry=${story}#workflows`}
                                    onClick={(event) =>
                                        openShowcase(event, () =>
                                            selectStory(story),
                                        )
                                    }
                                >
                                    {showcaseCopy[locale].stories[story].name}
                                </a>
                            ),
                        )}
                        <span
                            className="story-project-links"
                            role="group"
                            aria-label={showcaseCopy[locale].education.label}
                        >
                            {educationProjects.map(({ id, name }) => {
                                const Icon = id === "orrery" ? Orbit : Atom;
                                return (
                                    <a
                                        key={id}
                                        href={`/?industry=education&project=${id}#workflows`}
                                        onClick={(event) =>
                                            openShowcase(event, () =>
                                                selectProject(id),
                                            )
                                        }
                                    >
                                        <Icon aria-hidden size={16} />
                                        {name}
                                    </a>
                                );
                            })}
                        </span>
                    </nav>
                </div>
            </section>
            <section
                className="showcase-story-flow"
                id="work-order-story"
                aria-labelledby="showcase-story-title"
            >
                <div
                    className="showcase-story-track"
                    ref={track}
                    aria-hidden="true"
                >
                    {content.steps.map((_, index) => (
                        <span id={`work-order-step-${index + 1}`} key={index} />
                    ))}
                </div>
                <div
                    className="showcase-story-board"
                    ref={board}
                    data-stage={active}
                >
                    <div className="showcase-story-grid" aria-hidden="true" />
                    <h2 id="showcase-story-title">{content.story}</h2>
                    <div className="showcase-story-monitor">
                        {failed ? (
                            <img
                                src="/media/showcase/work-order-poster.webp"
                                alt={content.job}
                            />
                        ) : (
                            <video
                                ref={video}
                                src={source}
                                poster="/media/showcase/work-order-poster.webp"
                                muted
                                playsInline
                                preload="auto"
                                aria-label={content.story}
                                onLoadedData={(event) =>
                                    seekFrame(event.currentTarget)
                                }
                                onSeeked={(event) =>
                                    seekFrame(event.currentTarget)
                                }
                                onError={() => setFailed(true)}
                            />
                        )}
                    </div>
                    <div className="showcase-story-playhead" aria-hidden="true">
                        <span />
                    </div>
                    <div className="showcase-story-record">
                        <span>{content.job}</span>
                        <strong key={active}>
                            {complete
                                ? content.ready
                                : content.steps[active][0]}
                        </strong>
                        <p>{content.steps[active][1]}</p>
                        {failed ? (
                            <small>
                                {showcaseCopy[locale].videoUnavailable}
                            </small>
                        ) : complete ? (
                            <a href="#workflows">
                                {content.finished}{" "}
                                <ArrowDown size={14} aria-hidden />
                            </a>
                        ) : (
                            <small>
                                <span className="story-scroll-hint">
                                    {content.instruction}
                                </span>
                                <span className="story-select-hint">
                                    {content.choose}
                                </span>
                            </small>
                        )}
                    </div>
                    <ol className="showcase-story-nodes">
                        {content.steps.map(([title, detail], index) => {
                            const Icon = icons[index];
                            return (
                                <li key={index} data-reached={index <= active}>
                                    <a
                                        href={`#work-order-step-${index + 1}`}
                                        aria-current={
                                            index === active
                                                ? "step"
                                                : undefined
                                        }
                                        onClick={(event) => {
                                            if (
                                                event.metaKey ||
                                                event.ctrlKey ||
                                                event.shiftKey ||
                                                event.altKey
                                            )
                                                return;
                                            if (
                                                window.matchMedia(
                                                    "(prefers-reduced-motion: reduce)",
                                                ).matches
                                            ) {
                                                event.preventDefault();
                                                setActive(index);
                                                setComplete(
                                                    index ===
                                                        content.steps.length -
                                                            1,
                                                );
                                                targetTime.current =
                                                    chapterPreviews[index];
                                                board.current?.style.setProperty(
                                                    "--story-progress",
                                                    String(
                                                        (index + 1) /
                                                            content.steps
                                                                .length,
                                                    ),
                                                );
                                                if (video.current)
                                                    seekFrame(video.current);
                                            }
                                        }}
                                    >
                                        <Icon size={20} aria-hidden />
                                        <span>{title}</span>
                                        <small>{detail}</small>
                                    </a>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            </section>
        </div>
    );
}
