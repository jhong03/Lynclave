import { Head, Link } from "@inertiajs/react";
import { PublicFrame } from "@/service/chrome";
import { useWords } from "@/service/i18n";

export default function Expired() {
    const { t } = useWords();
    return (
        <PublicFrame>
            <Head title={t("expired")} />
            <main className="svc-standalone">
                <h1>{t("expired")}</h1>
                <p>{t("expired_body")}</p>
                <Link className="svc-button primary" href="/">
                    {t("home")}
                </Link>
            </main>
        </PublicFrame>
    );
}
