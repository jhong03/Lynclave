import { Head, useForm } from "@inertiajs/react";
import { ArrowRight } from "lucide-react";
import { FieldErrors, PublicFrame } from "@/service/chrome";
import { useWords } from "@/service/i18n";

export default function Guided() {
    const { t, name } = useWords();
    const form = useForm({ notice: false });

    return (
        <PublicFrame>
            <Head title={name} />
            <main className="svc-standalone">
                <h1>{t("welcome_title")}</h1>
                <p>{t("welcome_description")}</p>
                <form
                    className="svc-launch"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post("/demo/launch");
                    }}
                >
                    <label className="svc-checkbox">
                        <input
                            type="checkbox"
                            required
                            checked={form.data.notice}
                            onChange={(event) =>
                                form.setData("notice", event.target.checked)
                            }
                        />
                        <span>{t("notice")}</span>
                    </label>
                    <FieldErrors errors={form.errors} />
                    <button
                        className="svc-button primary"
                        disabled={form.processing}
                    >
                        {t(form.processing ? "provisioning" : "launch")}
                        <ArrowRight aria-hidden size={17} />
                    </button>
                </form>
            </main>
        </PublicFrame>
    );
}
