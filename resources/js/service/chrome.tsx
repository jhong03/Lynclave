import { Link, router } from "@inertiajs/react";
import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import AppLogoIcon from "@/components/app-logo-icon";
import { useAppearance, type Appearance } from "@/hooks/use-appearance";
import { languages, useWords } from "./i18n";

export function Brand({ label }: { label?: string } = {}) {
    const { name } = useWords();
    return (
        <Link href="/" className="svc-brand">
            <AppLogoIcon className="size-9 shrink-0" />
            <span>{label ?? name}</span>
        </Link>
    );
}

export function Preferences() {
    const { t, locale } = useWords();
    const { appearance, updateAppearance } = useAppearance();
    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    return (
        <div className="svc-preferences">
            <select
                aria-label={t("language")}
                value={locale}
                onChange={(event) =>
                    router.post(
                        "/preferences",
                        { locale: event.target.value },
                        { preserveScroll: true, preserveState: true },
                    )
                }
            >
                {Object.entries(languages).map(([id, label]) => (
                    <option key={id} value={id}>
                        {label}
                    </option>
                ))}
            </select>
            <label className="svc-theme">
                {appearance === "dark" ? (
                    <Moon size={15} aria-hidden />
                ) : (
                    <Sun size={15} aria-hidden />
                )}
                <select
                    aria-label={t("theme")}
                    value={appearance}
                    onChange={(event) =>
                        updateAppearance(event.target.value as Appearance)
                    }
                >
                    {["system", "light", "dark"].map((mode) => (
                        <option key={mode} value={mode}>
                            {t(mode)}
                        </option>
                    ))}
                </select>
            </label>
        </div>
    );
}

export function PublicFrame({ children }: { children: React.ReactNode }) {
    return (
        <div className="svc-public">
            <header className="svc-public-header">
                <Brand />
                <Preferences />
            </header>
            {children}
        </div>
    );
}

export function FieldErrors({ errors }: { errors: Record<string, string> }) {
    return (
        Object.keys(errors).length > 0 && (
            <ul role="alert" className="svc-errors">
                {Object.entries(errors).map(([key, error]) => (
                    <li key={key}>{error}</li>
                ))}
            </ul>
        )
    );
}
