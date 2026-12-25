import {
    ArrowRight,
    BotMessageSquare,
    CalendarCheck,
    FileText,
    PackageOpen,
    RotateCcw,
    Sprout,
    Volume2,
    Wallet,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { languages, type Locale } from "./i18n";
import { useShowcaseVideo } from "./use-showcase-video";
import { showcaseCopy } from "./showcase-copy";
import "../../css/products.css";

const planned = {
    Chat: BotMessageSquare,
    Planner: CalendarCheck,
    Quote: FileText,
    Stock: PackageOpen,
    Finance: Wallet,
};

type ToolsCopy = {
    navigation: string;
    region: string;
    meadow: {
        status: string;
        subject: string;
        ages: string;
        description: string;
        highlights: string;
        chapters: [string, string, string, string];
        replay: string;
    };
    intro: string;
    details: string;
    highlights: string;
    chapters: [string, string, string];
    service: string;
    workflow: string;
    labs: string;
    discuss: string;
    consumer: string;
    business: string;
    plannedEdition: string;
    sound: string;
    subtitles: string;
    off: string;
    unavailable: string;
    description: string;
    next: string;
    items: Record<keyof typeof planned, string>;
};

export const toolsCopy: Record<Locale, ToolsCopy> = {
    en: {
        navigation: "Explore tools",
        region: "Lynclave Tools",
        intro: "Explore Dashboard Engine, Lynclave Service and a preview of Number Meadow, our mathematics game for children.",
        meadow: {
            status: "In development",
            subject: "Mathematics",
            ages: "Ages 4–12",
            description:
                "This early version covers mathematics only. Start with picture counting and progress to times tables. The most advanced group, ages 10–12, tackles ratios, percentages and calculations with brackets. Children can also decorate their own 3D garden.",
            highlights: "Preview chapters",
            chapters: [
                "Ages 4–6 · Picture counting",
                "Ages 7–9 · Times tables",
                "Ages 10–12 · Double brackets",
                "My Garden",
            ],
            replay: "Replay preview",
        },
        details: "Explore our products",
        highlights: "Trailer highlights",
        chapters: [
            "Ask about system health",
            "Set a focus timer",
            "Arrange widgets",
        ],
        service:
            "Dispatchers and technicians share one record of each visit, from the first request to the final PDF.",
        workflow: "Watch the service workflow",
        labs: "We’re planning five tools to help teams handle everyday tasks, from answering enquiries to tracking cash flow.",
        discuss: "Discuss a product with us",
        consumer: "Consumer edition · Windows preview",
        business: "Business edition · Planned",
        plannedEdition:
            "A shared view of team schedules, open tasks and shift handovers.",
        sound: "Replay with sound",
        subtitles: "Subtitles",
        off: "Off",
        unavailable: "The trailer is unavailable.",
        description:
            "A Windows desktop dashboard with a local AI assistant. Keep system performance, reminders and app shortcuts in view as you work.",
        next: "Planned tools",
        items: {
            Chat: "Draft customer replies in English, Malay and Mandarin using your own FAQs.",
            Planner:
                "Turn requests into a daily schedule and flag overlapping appointments.",
            Quote: "Build an itemised quote in RM and track when to follow up.",
            Stock: "Compare stock counts with minimum levels and prepare a reorder list.",
            Finance:
                "Track overdue invoices, expenses and upcoming cash needs.",
        },
    },
    ms: {
        navigation: "Terokai alat",
        region: "Alat Lynclave",
        intro: "Terokai Dashboard Engine, Lynclave Service dan pratonton Number Meadow, permainan matematik kami untuk kanak-kanak.",
        meadow: {
            status: "Dalam pembangunan",
            subject: "Matematik",
            ages: "Umur 4–12 tahun",
            description:
                "Versi awal ini hanya merangkumi matematik. Mula dengan membilang gambar, kemudian belajar sifir. Kumpulan paling maju, umur 10–12 tahun, meneroka nisbah, peratus dan pengiraan dengan kurungan. Kanak-kanak juga boleh menghias taman 3D sendiri.",
            highlights: "Bab pratonton",
            chapters: [
                "4–6 tahun · Membilang gambar",
                "7–9 tahun · Sifir",
                "10–12 tahun · Dua pasang kurungan",
                "Taman Saya",
            ],
            replay: "Main semula",
        },
        details: "Terokai produk kami",
        highlights: "Sorotan treler",
        chapters: [
            "Tanya tentang prestasi sistem",
            "Tetapkan pemasa fokus",
            "Susun widget",
        ],
        service:
            "Penyelaras dan juruteknik berkongsi rekod lawatan yang sama daripada permintaan awal hingga laporan PDF.",
        workflow: "Tonton aliran kerja servis",
        labs: "Kami merancang lima alat untuk membantu pasukan mengurus tugas harian, daripada menjawab pertanyaan hingga memantau aliran tunai.",
        discuss: "Bincangkan produk dengan kami",
        consumer: "Edisi pengguna · Pratonton Windows",
        business: "Edisi perniagaan · Dalam perancangan",
        plannedEdition:
            "Paparan bersama untuk jadual pasukan, tugasan terbuka dan serahan syif.",
        sound: "Ulang dengan bunyi",
        subtitles: "Sari kata",
        off: "Matikan",
        unavailable: "Treler tidak tersedia.",
        description:
            "Papan pemuka desktop Windows dengan pembantu AI yang berjalan pada komputer anda. Pantau prestasi sistem, peringatan dan pintasan aplikasi semasa bekerja.",
        next: "Alat dalam perancangan",
        items: {
            Chat: "Draf jawapan dalam bahasa Inggeris, Melayu dan Mandarin berdasarkan soalan lazim anda.",
            Planner:
                "Susun permintaan dalam jadual harian dan kesan janji temu yang bertindih.",
            Quote: "Sediakan sebut harga terperinci dalam RM dan tetapkan tarikh susulan.",
            Stock: "Bandingkan kuantiti stok dengan paras minimum dan sediakan senarai pesanan semula.",
            Finance:
                "Pantau invois tertunggak, perbelanjaan dan keperluan tunai yang akan datang.",
        },
    },
    "zh-Hans": {
        navigation: "探索工具",
        region: "Lynclave 工具",
        intro: "了解 Dashboard Engine 和 Lynclave Service，并预览儿童数学游戏 Number Meadow。",
        meadow: {
            status: "开发中",
            subject: "数学",
            ages: "4–12 岁",
            description:
                "当前版本只包含数学内容。孩子从看图数数开始，逐步学习乘法。难度最高的 10–12 岁组涵盖比、百分数和带括号的混合运算。孩子还可以装饰自己的 3D 花园。",
            highlights: "预览章节",
            chapters: [
                "4–6 岁 · 看图数数",
                "7–9 岁 · 乘法口诀",
                "10–12 岁 · 两组括号的混合运算",
                "我的花园",
            ],
            replay: "重播预览",
        },
        details: "探索我们的产品",
        highlights: "预告片看点",
        chapters: ["询问系统运行状况", "设置专注计时器", "调整组件布局"],
        service:
            "从收到客户请求到生成 PDF 报告，调度员与技术员共用同一份上门服务记录。",
        workflow: "观看上门服务流程",
        labs: "我们正在规划五款工具，帮助团队处理日常事务，从回复客户咨询到跟踪现金流。",
        discuss: "与我们讨论产品需求",
        consumer: "个人版 · Windows 预览",
        business: "企业版 · 规划中",
        plannedEdition: "在共享仪表板上查看团队日程、待办任务和交接班记录。",
        sound: "开启声音并重播",
        subtitles: "字幕",
        off: "关闭",
        unavailable: "暂时无法播放预告片。",
        description:
            "内置本地 AI 助手的 Windows 桌面仪表板。工作时随时查看系统性能、提醒事项和应用快捷方式。",
        next: "规划中的工具",
        items: {
            Chat: "根据您的常见问题，用英语、马来语和中文起草客户回复。",
            Planner: "将客户需求排入每日行程，标出时间冲突的预约。",
            Quote: "以马币列出报价明细，并记录下次跟进日期。",
            Stock: "对照最低库存量核对现有库存，生成补货清单。",
            Finance: "跟踪逾期发票、开支及近期现金需求。",
        },
    },
};

const meadowHighlights = [
    { start: 0, end: 20 },
    { start: 20, end: 26 },
    { start: 26, end: 34 },
    { start: 34, end: 50 },
] as const;

const engineHighlights = [
    { start: 5.5, end: 17.5 },
    { start: 21, end: 24.75 },
    { start: 32.25, end: 38.75 },
] as const;

function ProductTrailer({
    locale,
    product,
}: {
    locale: Locale;
    product: "number-meadow" | "dashboard-engine";
}) {
    const copy = toolsCopy[locale];
    const meadow = product === "number-meadow";
    const name = meadow ? "Number Meadow" : "Dashboard Engine";
    const trailer = "/media/showcase/" + product;
    const highlights = meadow ? meadowHighlights : engineHighlights;
    const labels = meadow ? copy.meadow : copy;
    const player = useRef<HTMLVideoElement>(null);
    const [active, setActive] = useState(-1);
    const [nearby, setNearby] = useState(false);
    const { source, failed, setFailed } = useShowcaseVideo(
        nearby ? product : null,
    );
    const [caption, setCaption] = useState<string>(locale);

    useEffect(() => {
        const video = player.current;
        if (!video) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                setNearby(true);
                observer.disconnect();
            },
            { rootMargin: "480px 0px" },
        );
        observer.observe(video);
        return () => observer.disconnect();
    }, []);

    function selectCaption(language: string) {
        const video = player.current;
        if (!video) return;
        for (const track of Array.from(video.textTracks)) {
            track.mode = track.language === language ? "showing" : "disabled";
        }
        setCaption(language);
    }

    useEffect(() => {
        const video = player.current;
        if (!video || failed) return;
        selectCaption(locale);
        const tracks = video.textTracks;
        function sync() {
            setCaption(
                Array.from(tracks).find((track) => track.mode === "showing")
                    ?.language ?? "",
            );
        }
        tracks.addEventListener("change", sync);
        return () => tracks.removeEventListener("change", sync);
    }, [locale, failed]);

    useEffect(() => {
        const video = player.current;
        if (!video || failed || !source) return;
        const motion = matchMedia("(prefers-reduced-motion: reduce)");
        let visible = false;
        let resume = true;
        const update = () => {
            if (!visible || document.hidden) {
                if (!video.paused) {
                    resume = video.muted;
                    video.pause();
                }
                return;
            }
            if (resume && !motion.matches && video.muted) {
                resume = false;
                void video.play().catch(() => {
                    /* Native controls remain available. */
                });
            }
        };
        const observer = new IntersectionObserver(
            ([entry]) => {
                visible = entry.intersectionRatio >= 0.35;
                update();
            },
            { threshold: 0.35 },
        );
        observer.observe(video);
        const onMotionChange = () => {
            if (motion.matches) video.pause();
            else update();
        };
        motion.addEventListener("change", onMotionChange);
        document.addEventListener("visibilitychange", update);
        return () => {
            observer.disconnect();
            motion.removeEventListener("change", onMotionChange);
            document.removeEventListener("visibilitychange", update);
            video.pause();
        };
    }, [failed, source]);

    function playFrom(seconds: number, sound = false) {
        const video = player.current;
        if (!video) return;
        const bounds = video.getBoundingClientRect();
        if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
            video.scrollIntoView({ block: "center", behavior: "instant" });
        }
        if (sound) video.muted = false;
        video.currentTime = seconds;
        void video.play().catch(() => {
            video.muted = true;
        });
    }

    const chapters = (
        <div
            className="product-chapters"
            role="group"
            aria-label={labels.highlights}
        >
            {highlights.map(({ start }, index) => (
                <button
                    key={start}
                    type="button"
                    disabled={!source}
                    aria-current={active === index ? "time" : undefined}
                    onClick={() => playFrom(start)}
                >
                    <span aria-hidden>
                        0:{String(Math.floor(start)).padStart(2, "0")}
                    </span>
                    {labels.chapters[index]}
                </button>
            ))}
        </div>
    );
    return (
        <>
            <figure>
                {failed ? (
                    <>
                        <img
                            src={trailer + ".webp"}
                            width={1280}
                            height={720}
                            alt={name}
                        />
                        <figcaption>{copy.unavailable}</figcaption>
                    </>
                ) : (
                    <>
                        <video
                            ref={player}
                            aria-label={name}
                            width={1280}
                            height={720}
                            src={source}
                            poster={trailer + ".webp"}
                            muted
                            playsInline
                            loop
                            controls={!!source}
                            preload="metadata"
                            onTimeUpdate={({ currentTarget }) => {
                                const time = currentTarget.currentTime;
                                setActive(
                                    highlights.findIndex(
                                        ({ start, end }) =>
                                            time >= start && time < end,
                                    ),
                                );
                            }}
                            onError={() => setFailed(true)}
                        >
                            {Object.entries(languages).map(([id, name]) => (
                                <track
                                    key={id}
                                    src={trailer + "." + id + ".vtt"}
                                    kind="captions"
                                    srcLang={id}
                                    label={name}
                                    default={id === locale}
                                />
                            ))}
                        </video>
                        <figcaption>
                            <button
                                type="button"
                                onClick={() => playFrom(0, !meadow)}
                                disabled={!source}
                            >
                                {meadow ? (
                                    <RotateCcw size={16} aria-hidden />
                                ) : (
                                    <Volume2 size={16} aria-hidden />
                                )}
                                {meadow ? copy.meadow.replay : copy.sound}
                            </button>
                            <label>
                                {copy.subtitles}
                                <select
                                    value={caption}
                                    onChange={(e) =>
                                        selectCaption(e.target.value)
                                    }
                                >
                                    <option value="">{copy.off}</option>
                                    {Object.entries(languages).map(
                                        ([id, name]) => (
                                            <option key={id} value={id}>
                                                {name}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </label>
                            {!meadow && chapters}
                        </figcaption>
                    </>
                )}
            </figure>
            {meadow && !failed && chapters}
        </>
    );
}

export function ProductsPage({ locale }: { locale: Locale }) {
    return <ShowcaseTools locale={locale} detailed />;
}

export function ShowcaseTools({
    locale,
    detailed = false,
}: {
    locale: Locale;
    detailed?: boolean;
}) {
    const copy = toolsCopy[locale];
    const workflow = showcaseCopy[locale];
    const Heading = detailed ? "h1" : "h2";
    const Product = detailed ? "h2" : "h3";
    const Subhead = detailed ? "h3" : "h4";
    const labs = (
        <section
            id="labs"
            className="product-labs"
            aria-labelledby="labs-heading"
        >
            <header className="showcase-section-heading">
                {!detailed && <span className="labs-status">{copy.next}</span>}
                <Product id="labs-heading">Lynclave Labs</Product>
                {detailed && <p>{copy.labs}</p>}
            </header>
            <ul aria-label={copy.next}>
                {Object.entries(planned).map(([name, Icon]) => (
                    <li key={name}>
                        <span className="showcase-service-icon">
                            <Icon size={21} aria-hidden />
                        </span>
                        <div>
                            <Subhead>Lynclave {name}</Subhead>
                            <p>{copy.items[name as keyof typeof planned]}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );

    return (
        <section
            id="tools"
            className={
                detailed ? "showcase-tools product-catalogue" : "showcase-tools"
            }
            aria-label={copy.region}
        >
            <header className="showcase-section-heading product-heading">
                <div>
                    <Heading id="tools-heading">Lynclave Products</Heading>
                    {detailed && <p>{copy.intro}</p>}
                </div>
                <a
                    className="showcase-services-link"
                    href={detailed ? "/contact" : "/products"}
                >
                    {detailed ? copy.discuss : copy.details}
                    <ArrowRight size={17} aria-hidden />
                </a>
            </header>
            <div
                className={
                    detailed
                        ? "showcase-tools-layout"
                        : "showcase-tools-layout engine-feature"
                }
            >
                <article id="dashboard-engine" className="showcase-engine">
                    <header className="engine-intro">
                        <span className="engine-edition">{copy.consumer}</span>
                        <Product>Dashboard Engine</Product>
                        <p>{copy.description}</p>
                    </header>
                    <ProductTrailer
                        locale={locale}
                        product="dashboard-engine"
                    />
                    <div className="engine-business">
                        <Subhead>{copy.business}</Subhead>
                        <p>{copy.plannedEdition}</p>
                    </div>
                </article>
                {detailed ? (
                    <article id="lynclave-service" className="product-service">
                        <span>{workflow.working}</span>
                        <Product>Lynclave Service</Product>
                        <p>{copy.service}</p>
                        <dl>
                            {workflow.stories.service.scenes.map(
                                ([name, , example], index) => (
                                    <div key={name}>
                                        <dt>
                                            <span aria-hidden>
                                                0{index + 1}
                                            </span>
                                            {name}
                                        </dt>
                                        <dd>{example}</dd>
                                    </div>
                                ),
                            )}
                        </dl>
                        <a
                            href="/?industry=service#workflows"
                            className="showcase-services-link"
                        >
                            {copy.workflow}
                            <ArrowRight size={17} aria-hidden />
                        </a>
                    </article>
                ) : (
                    labs
                )}
            </div>
            <article
                id="number-meadow"
                className="showcase-engine meadow-feature"
                aria-labelledby="meadow-heading"
            >
                <header className="engine-intro">
                    <div className="meadow-status">
                        <Sprout size={19} aria-hidden />
                        {copy.meadow.subject} · {copy.meadow.ages}
                        <span>{copy.meadow.status}</span>
                    </div>
                    <Product id="meadow-heading">Number Meadow</Product>
                    <p>{copy.meadow.description}</p>
                </header>
                <ProductTrailer locale={locale} product="number-meadow" />
            </article>
            {detailed && labs}
        </section>
    );
}
