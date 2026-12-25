import { Head, Link } from "@inertiajs/react";
import { PublicFrame } from "@/service/chrome";
import { useWords } from "@/service/i18n";

export default function ServiceError({
    status,
    message,
    returnTo,
}: {
    status: number;
    message: string | null;
    returnTo: string;
}) {
    const { t } = useWords();
    const hasDescription = [403, 404, 409, 419, 429, 503].includes(status);
    return (
        <PublicFrame>
            <Head title={t("error")} />
            <main className="svc-standalone">
                <h1>{t("error")}</h1>
                {(message || hasDescription) && (
                    <p>{message ?? t("error_" + status)}</p>
                )}
                <Link className="svc-button primary" href={returnTo}>
                    {t("retry")}
                </Link>
            </main>
        </PublicFrame>
    );
}
