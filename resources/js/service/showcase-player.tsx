import {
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
import { languages, type Locale } from "./i18n";
import {
    showcaseCopy,
    type EducationProject,
    type Story,
} from "./showcase-copy";
import { secondsPerScene, useShowcaseVideo } from "./use-showcase-video";
export const storyIcons = {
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
