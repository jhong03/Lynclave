import { Head, Link } from "@inertiajs/react";
import { createElement, useEffect, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import "./circuit-field.js";
import { Brand, Preferences } from "./chrome";
import { phase11Copy } from "./phase11-copy";
import { companyCopy } from "./company-copy";
import { useWords } from "./i18n";
import { showcaseCopy } from "./showcase-copy";
import "../../css/showcase.css";
import "../../css/company.css";

const sections = ["services", "products", "education", "contact"] as const;
type Section = (typeof sections)[number] | "home";
export function CompanyFrame({
    children,
    section,
    standardAvailable,
}: {
    children: ReactNode;
    section: Section;
    standardAvailable: boolean;
}) {
    const { locale } = useWords();
    useEffect(() => {
        let active = true;
        const logo = document.querySelector<HTMLImageElement>(
            ".company-header .svc-brand img",
        );
        void Promise.all([
            document.fonts.ready,
            logo?.decode().catch(() => {}),
        ]).then(() => {
            if (active)
                document.dispatchEvent(new Event("lynclave:showcase-ready"));
        });
        return () => {
            active = false;
        };
    }, []);
    const copy = {
        ...companyCopy[locale],
        education: phase11Copy[locale].education,
        services: phase11Copy[locale].solutions,
    };
    return (
        <div className="svc-public showcase">
            <Head
                title={
                    "Lynclave · " +
                    (section === "home"
                        ? "Intelligence, Engineered."
                        : copy[section])
                }
            >
                <meta
                    name="description"
                    content={copy.aboutBody.split(/[.。]/)[0]}
                />
            </Head>
            {createElement("lynclave-circuit", { "aria-hidden": true })}
            <header className="svc-public-header company-header">
                <Brand label="Lynclave" />
                <nav className="company-nav" aria-label={copy.nav}>
                    {sections.map((id) => (
                        <Link
                            key={id}
                            href={"/" + id}
                            className={
                                id === "contact"
                                    ? "company-contact-button"
                                    : undefined
                            }
                            aria-current={id === section ? "page" : undefined}
                        >
                            {copy[id]}
                            {id === "contact" && (
                                <ArrowUpRight aria-hidden size={15} />
                            )}
                        </Link>
                    ))}
                </nav>
                <Preferences />
            </header>
            <main className="showcase-main">{children}</main>
            <footer className="showcase-footer company-footer">
                <div>
                    <Brand label="Lynclave" />
                    <span>{copy.location}</span>
                </div>
                <div>
                    <Link href="/">{copy.home}</Link>
                    <a href={section === "home" ? "#about" : "/#about"}>
                        {copy.about}
                    </a>
                    {sections.map((id) => (
                        <Link key={id} href={"/" + id}>
                            {copy[id]}
                        </Link>
                    ))}
                    {standardAvailable && (
                        <Link href="/login">
                            {showcaseCopy[locale].account}
                        </Link>
                    )}
                </div>
            </footer>
        </div>
    );
}
