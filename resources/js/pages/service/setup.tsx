import { Head, router, useForm } from "@inertiajs/react";
import { FieldErrors, PublicFrame } from "@/service/chrome";
import { useWords } from "@/service/i18n";

export default function Setup({
    workspaces,
}: {
    workspaces: { id: string; name: string }[];
}) {
    const { t } = useWords();
    const join = useForm({ code: "" });
    const form = useForm({ name: "" });
    return (
        <PublicFrame>
            <Head title={t("setup")} />
            <main className="svc-standalone">
                <h1>{t("setup")}</h1>
                <form
                    className="svc-fields"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post("/workspace");
                    }}
                >
                    <label>
                        {t("name")}
                        <input
                            value={form.data.name}
                            onChange={(event) =>
                                form.setData("name", event.target.value)
                            }
                            required
                            maxLength={120}
                        />
                    </label>
                    <FieldErrors errors={form.errors} />
                    <button
                        className="svc-button primary"
                        disabled={form.processing}
                    >
                        {t("save")}
                    </button>
                </form>
                <section className="svc-panel">
                    <h2>{t("join_workspace")}</h2>
                    <form
                        className="svc-fields"
                        onSubmit={(event) => {
                            event.preventDefault();
                            join.post("/workspace/join");
                        }}
                    >
                        <label>
                            {t("invite_code")}
                            <input
                                value={join.data.code}
                                maxLength={48}
                                required
                                onChange={(event) =>
                                    join.setData("code", event.target.value)
                                }
                            />
                        </label>
                        <FieldErrors errors={join.errors} />
                        <button
                            className="svc-button"
                            disabled={join.processing}
                        >
                            {t("join_workspace")}
                        </button>
                    </form>
                </section>
                {workspaces.length > 0 && (
                    <section className="svc-panel">
                        <h2>{t("switch_workspace")}</h2>
                        {workspaces.map((item) => (
                            <button
                                className="svc-button"
                                key={item.id}
                                onClick={() =>
                                    router.post("/workspace/switch", {
                                        workspace: item.id,
                                    })
                                }
                            >
                                {item.name}
                            </button>
                        ))}
                    </section>
                )}
            </main>
        </PublicFrame>
    );
}
