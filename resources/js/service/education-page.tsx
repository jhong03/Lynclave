import { useState } from "react";
import { Link } from "@inertiajs/react";
import { ShowcasePlayer } from "./showcase-player";
import type { Locale } from "./i18n";
import type { EducationProject } from "./showcase-copy";
import { phase11Copy } from "./phase11-copy";
export function EducationPage({ locale }: { locale: Locale }) {
    const t = phase11Copy[locale];
    return (
        <section className="education-page">
            <header className="showcase-section-heading">
                <span className="company-eyebrow">Lynclave</span>
                <h1>{t.education}</h1>
                <p>{t.educationIntro}</p>
            </header>
            <div className="education-grid">
                {(["orrery", "omniscale"] as const).map((project) => (
                    <EducationProjectCard
                        key={project}
                        project={project}
                        locale={locale}
                    />
                ))}
            </div>
            <p className="education-note">{t.educationNote}</p>
            <Link href="/contact" className="svc-button primary">
                {locale === "en"
                    ? "Discuss an educational application"
                    : locale === "ms"
                      ? "Bincangkan aplikasi pendidikan"
                      : "讨论教育应用开发"}
            </Link>
        </section>
    );
}
function EducationProjectCard({
    project,
    locale,
}: {
    project: EducationProject;
    locale: Locale;
}) {
    const [playing, setPlaying] = useState(false),
        [captions, setCaptions] = useState<Locale | null>(null);
    return (
        <article className="education-card">
            <ShowcasePlayer
                story="education"
                project={project}
                locale={locale}
                captions={captions ?? locale}
                selectCaptions={setCaptions}
                playing={playing}
                setPlaying={setPlaying}
            />
        </article>
    );
}
