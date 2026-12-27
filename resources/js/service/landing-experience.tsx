import { Link } from "@inertiajs/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { SolutionsPage } from "@/service/solutions-page";
import { CompanyFrame } from "@/service/company-frame";
import { CompanyStory } from "@/service/company-story";
import { companyCopy } from "@/service/company-copy";
import { useWords, type Locale } from "@/service/i18n";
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
import { ShowcasePlayer, storyIcons } from "@/service/showcase-player";

function Services({
    locale,
    catalog = false,
}: {
    locale: Locale;
    catalog?: boolean;
}) {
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
                href={catalog ? "#solution-catalog" : "/services"}
            >
                {companyCopy[locale].allServices}
                <ArrowRight size={16} aria-hidden />
            </Link>
        </section>
    );
}

export default function LandingExperience({
    solutions = false,
    standardAvailable,
    initialStory,
    initialProject,
    previewOrbit,
}: {
    solutions?: boolean;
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
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        function updateMotion() {
            setPlaying(!motion.matches);
        }
        updateMotion();
        motion.addEventListener("change", updateMotion);
        return () => motion.removeEventListener("change", updateMotion);
    }, []);

    return (
        <CompanyFrame
            standardAvailable={standardAvailable}
            section={solutions ? "services" : "home"}
        >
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
                        <a
                            href={solutions ? "/products" : "#tools"}
                            className="svc-button"
                        >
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
            <Services locale={locale} catalog={solutions} />
            {solutions && (
                <section id="solution-catalog">
                    <SolutionsPage locale={locale} embedded />
                </section>
            )}
            {!solutions && <ShowcaseTools locale={locale} />}
            <CompanyStory locale={locale} />
        </CompanyFrame>
    );
}
