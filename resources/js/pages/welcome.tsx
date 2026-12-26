import { Link } from "@inertiajs/react";
import {
    ArrowDown,
    ArrowRight,
    ArrowUpRight,
    BedDouble,
    ClipboardList,
    Coffee,
    Factory,
    GraduationCap,
    Play,
    Pause,
    Scissors,
    Truck,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CompanyFrame } from "@/service/company-frame";
import { CompanyStory } from "@/service/company-story";
import { companyCopy } from "@/service/company-copy";
import { languages, useWords, type Locale } from "@/service/i18n";
import {
    educationProjects,
    showcaseCopy,
    storyIds,
    type EducationProject,
    type Story,
} from "@/service/showcase-copy";
import { serviceIcons, servicesCopy } from "@/service/showcase-services";
import { ShowcaseTools, toolsCopy } from "@/service/showcase-tools";
import { ShowcaseStory } from "@/service/showcase-story";
import {
    secondsPerScene,
    useShowcaseVideo,
} from "@/service/use-showcase-video";

const storyIcons = {
    service: ClipboardList,
    cafe: Coffee,
    beauty: Scissors,
    education: GraduationCap,
    hospitality: BedDouble,
    logistics: Truck,
    manufacturing: Factory,
};

// Each science recording opens with four five-second scenes, then eight-second close-ups.
const scienceSceneStarts = {
    orrery: [0, 5, 10, 15, 20, 28],
    omniscale: [0, 5, 10, 15, 20, 28, 36, 44],
};

export function ShowcasePlayer({
    story,
    project,
    locale,
    captions,
    selectCaptions,
    playing,
    setPlaying,
}: {
    story: Story;
    project: EducationProject;
    locale: Locale;
    captions: Locale;
    selectCaptions: (locale: Locale) => void;
    playing: boolean;
    setPlaying: (playing: boolean) => void;
}) {
    const copy = showcaseCopy[locale];
    const education = story === "education";
    const projectCopy = (language: Locale) =>
        education && project === "omniscale"
            ? showcaseCopy[language].education.omniscale
            : showcaseCopy[language].stories[story];
    const selected = projectCopy(locale);
    const [scene, setScene] = useState(0);
    const clip = education
        ? project
        : story === "service"
          ? "work-order"
          : story;
    const {
        source: videoSource,
        failed: videoFailed,
        setFailed: setVideoFailed,
    } = useShowcaseVideo(clip);
    const sceneStarts = education
        ? scienceSceneStarts[project]
        : selected.scenes.map((_, index) => index * secondsPerScene);
    const video = useRef<HTMLVideoElement>(null);
    const pendingSeek = useRef<number | null>(null);
    const playingVideo = playing && !videoFailed;
    const [, detail, caption] = projectCopy(captions).scenes[scene];
    const poster = `/media/showcase/${clip}-poster.webp`;
    const Icon = storyIcons[story];

    useEffect(() => {
        const element = video.current;
        if (element && videoSource) {
            if (playingVideo) {
                void element.play().catch((error: DOMException) => {
                    if (error.name !== "AbortError") setPlaying(false);
                });
            } else {
                element.pause();
            }
            return () => element.pause();
        }
    }, [playingVideo, setPlaying, videoSource]);

    function seek(index: number) {
        if (!videoFailed) {
            pendingSeek.current = sceneStarts[index];
            if (video.current) applyPendingSeek(video.current);
        }
        setScene(index);
    }

    function applyPendingSeek(element: HTMLVideoElement) {
        const target = pendingSeek.current;
        if (target === null) return;
        const ranges = element.seekable;
        for (let index = 0; index < ranges.length; index++) {
            if (ranges.start(index) <= target && target < ranges.end(index)) {
                pendingSeek.current = null;
                element.currentTime = target;
                return;
            }
        }
    }

    return (
        <div className="showcase-player">
            <div className="showcase-player-header">
                <div>
                    <span className="showcase-kind">
                        {education
                            ? copy.education.invitation
                            : story === "service"
                              ? copy.working
                              : copy.concept}
                    </span>
                    <h2>{selected.title}</h2>
                </div>
                <Icon aria-hidden size={22} />
            </div>
            <div className="showcase-screen">
                {videoFailed ? (
                    <img src={poster} alt={selected.title} />
                ) : (
                    <video
                        ref={video}
                        aria-label={selected.title}
                        src={videoSource}
                        poster={poster}
                        preload="auto"
                        muted
                        loop
                        playsInline
                        onError={() => setVideoFailed(true)}
                        onLoadedMetadata={(event) =>
                            applyPendingSeek(event.currentTarget)
                        }
                        onProgress={(event) =>
                            applyPendingSeek(event.currentTarget)
                        }
                        onCanPlayThrough={(event) =>
                            applyPendingSeek(event.currentTarget)
                        }
                        onTimeUpdate={(event) => {
                            if (pendingSeek.current !== null) return;
                            const time = event.currentTarget.currentTime;
                            setScene(
                                Math.max(
                                    0,
                                    sceneStarts.findLastIndex(
                                        (start) => start <= time,
                                    ),
                                ),
                            );
                        }}
                    />
                )}
            </div>
            {videoFailed && (
                <p className="showcase-caption" role="status">
                    {copy.videoUnavailable}
                </p>
            )}
            <p className="showcase-caption" lang={captions}>
                {videoFailed && <>{detail} </>}
                {caption}
            </p>
            <div className="showcase-controls">
                <button
                    type="button"
                    disabled={videoFailed}
                    onClick={() => setPlaying(!playing)}
                >
                    {playingVideo ? (
                        <Pause size={16} aria-hidden />
                    ) : (
                        <Play size={16} aria-hidden />
                    )}
                    {playingVideo ? copy.pause : copy.play}
                </button>
                <label>
                    {copy.captions}
                    <select
                        value={captions}
                        onChange={(event) =>
                            selectCaptions(event.target.value as Locale)
                        }
                    >
                        {Object.entries(languages).map(([code, label]) => (
                            <option key={code} value={code}>
                                {label}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
            <ol
                className="showcase-stages"
                aria-label={education ? copy.education.chapters : copy.stages}
            >
                {selected.scenes.map(([title], index) => (
                    <li key={title}>
                        <button
                            type="button"
                            aria-current={scene === index ? "step" : undefined}
                            onClick={() => seek(index)}
                        >
                            {title}
                        </button>
                    </li>
                ))}
            </ol>
            {education && project === "orrery" && (
                <div className="orrery-links">
                    <a
                        href="https://solar-system-sim.jhong03.workers.dev/"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {copy.education.open}
                        <ArrowUpRight aria-hidden size={16} />
                    </a>
                    <small>
                        {copy.education.credits}{" "}
                        <a
                            href="https://www.solarsystemscope.com/textures/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Solar System Scope
                        </a>{" "}
                        ·{" "}
                        <a
                            href="https://creativecommons.org/licenses/by/4.0/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            CC BY 4.0
                        </a>
                    </small>
                </div>
            )}
            {education && project === "omniscale" && (
                <div className="orrery-links">
                    <a
                        href="https://omniscale.pages.dev/"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {copy.education.openOmni}
                        <ArrowUpRight aria-hidden size={16} />
                    </a>
                </div>
            )}
        </div>
    );
}

function Services({ locale }: { locale: Locale }) {
    const copy = servicesCopy[locale];

    return (
        <section
            className="showcase-services"
            id="services"
            aria-labelledby="showcase-services-title"
        >
            <header className="showcase-section-heading">
                <span className="company-eyebrow">Lynclave Solutions</span>
                <h2 id="showcase-services-title">{copy.heading}</h2>
                <p>{copy.description}</p>
            </header>
            <ul className="showcase-service-grid">
                {Object.entries(serviceIcons).map(([id, Icon]) => {
                    const item = copy.items[id as keyof typeof serviceIcons];
                    return (
                        <li className="showcase-service-slot" key={id}>
                            <div className="showcase-service-card">
                                <span className="showcase-service-icon">
                                    <Icon size={22} aria-hidden />
                                </span>
                                <h3>{item.title}</h3>
                                <p>{item.detail}</p>
                                <span className="showcase-service-example">
                                    {item.example}
                                </span>
                            </div>
                        </li>
                    );
                })}
            </ul>
            <Link
                className="showcase-services-link company-more"
                href="/services"
            >
                {companyCopy[locale].allServices}
                <ArrowRight size={16} aria-hidden />
            </Link>
        </section>
    );
}

export default function Welcome({
    standardAvailable,
    initialStory,
    initialProject,
    previewOrbit,
}: {
    standardAvailable: boolean;
    initialStory: Story;
    initialProject: EducationProject;
    previewOrbit: boolean;
}) {
    const { locale } = useWords();
    const copy = showcaseCopy[locale];
    const [story, setStory] = useState(initialStory);
    const [project, setProject] = useState(initialProject);
    const [captions, setCaptions] = useState<Locale | null>(null);
    const [playing, setPlaying] = useState(false);

    function selectProject(id: EducationProject) {
        setProject(id);
        setStory("education");
    }

    useEffect(() => {
        document.dispatchEvent(new Event("lynclave:showcase-ready"));

        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        function updateMotion() {
            setPlaying(!motion.matches);
        }
        updateMotion();
        motion.addEventListener("change", updateMotion);
        return () => motion.removeEventListener("change", updateMotion);
    }, []);

    return (
        <CompanyFrame standardAvailable={standardAvailable} section="home">
            <ShowcaseStory
                previewOrbit={previewOrbit}
                locale={locale}
                selectStory={setStory}
                selectProject={selectProject}
            />
            <section className="showcase-hero">
                <div className="showcase-copy">
                    <h2>{copy.heading}</h2>
                    <p>{copy.description}</p>
                    <div className="svc-actions showcase-actions">
                        <a href="#workflows" className="svc-button primary">
                            {copy.watch}
                            <ArrowDown aria-hidden size={16} />
                        </a>
                        <a href="#tools" className="svc-button">
                            {toolsCopy[locale].navigation}
                        </a>
                        <a className="showcase-services-link" href="#services">
                            {servicesCopy[locale].navigation}
                            <ArrowRight aria-hidden size={16} />
                        </a>
                    </div>
                </div>
                <div className="showcase-viewer" id="workflows">
                    <div className="showcase-sidebar">
                        <h2
                            className="showcase-selector-title"
                            id="showcase-industries-title"
                        >
                            {copy.workflows}
                        </h2>
                        <form
                            action="/"
                            method="get"
                            className="showcase-selector"
                            aria-labelledby="showcase-industries-title"
                            onSubmit={(event) => {
                                event.preventDefault();
                                const submitter = (
                                    event.nativeEvent as SubmitEvent
                                ).submitter;
                                if (!(submitter instanceof HTMLButtonElement))
                                    return;

                                const selected = storyIds.find(
                                    (id) => id === submitter.value,
                                );
                                if (selected) setStory(selected);
                            }}
                        >
                            {storyIds.map((id) => {
                                const Icon = storyIcons[id];
                                return (
                                    <button
                                        key={id}
                                        type="submit"
                                        name="industry"
                                        value={id}
                                        aria-pressed={id === story}
                                    >
                                        <Icon size={16} aria-hidden />
                                        {copy.stories[id].name}
                                    </button>
                                );
                            })}
                        </form>
                        <div className="science-picker">
                            <h2 className="showcase-selector-title">
                                {copy.education.label}
                            </h2>
                            <div
                                role="group"
                                aria-label={copy.education.switcher}
                            >
                                {educationProjects.map(({ id, name }) => (
                                    <button
                                        key={id}
                                        type="button"
                                        aria-pressed={
                                            story === "education" &&
                                            project === id
                                        }
                                        onClick={() => selectProject(id)}
                                    >
                                        <img
                                            src={`/media/showcase/${id}-poster.webp`}
                                            loading="lazy"
                                            alt=""
                                        />
                                        {name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                    <ShowcasePlayer
                        key={story === "education" ? project : story}
                        story={story}
                        project={project}
                        locale={locale}
                        captions={captions ?? locale}
                        selectCaptions={setCaptions}
                        playing={playing}
                        setPlaying={setPlaying}
                    />
                </div>
            </section>
            <Services locale={locale} />
            <ShowcaseTools locale={locale} />
            <CompanyStory locale={locale} />
        </CompanyFrame>
    );
}
