import { Link } from "@inertiajs/react";
import { ArrowUpRight, Plus } from "lucide-react";
import { phase11Faq } from "./phase11-faq";
import { companyCopy } from "./company-copy";
import type { Locale } from "./i18n";

export function CompanyStory({ locale }: { locale: Locale }) {
    const t = companyCopy[locale];
    return (
        <div className="company-story">
            <section id="process" aria-labelledby="process-title">
                <h2 id="process-title">{t.process}</h2>
                <ol className="company-process">
                    {t.steps.map(([title, description], i) => (
                        <li key={title}>
                            <span aria-hidden>0{i + 1}</span>
                            <h3>{title}</h3>
                            <p>{description}</p>
                        </li>
                    ))}
                </ol>
            </section>
            <section
                id="about"
                className="company-columns"
                aria-labelledby="about-title"
            >
                <div>
                    <span className="company-eyebrow">{t.location}</span>
                    <h2 id="about-title">{t.aboutHeading}</h2>
                </div>
                <div>
                    <p>{t.aboutBody}</p>
                    <p>{t.example}</p>
                </div>
            </section>
            <section
                id="faq"
                className="company-columns"
                aria-labelledby="faq-title"
            >
                <h2 id="faq-title">{t.faq}</h2>
                <div>
                    {phase11Faq[locale].map(([question, answer]) => (
                        <details key={question}>
                            <summary>
                                {question}
                                <Plus size={18} aria-hidden />
                            </summary>
                            <p>{answer}</p>
                        </details>
                    ))}
                </div>
            </section>
            <section
                id="start"
                className="company-cta"
                aria-labelledby="project-title"
            >
                <div>
                    <h2 id="project-title">{t.closing}</h2>
                    <p>{t.invitation}</p>
                </div>
                <Link href="/contact" className="svc-button primary">
                    {t.contact}
                    <ArrowUpRight size={18} aria-hidden />
                </Link>
            </section>
        </div>
    );
}
