import { useForm } from "@inertiajs/react";
import { useState } from "react";
import { FieldErrors } from "./chrome";
import { languages, useWords, type Locale } from "./i18n";
import type { Demo, RecordDetail } from "./types";

const messages: Record<Locale, (title: string, due: string) => string> = {
    en: (title, due) =>
        `Hello, this is a reminder that "${title}" is due on ${due}. Please let us know a suitable service date. Thank you.`,
    ms: (title, due) =>
        `Salam, ini peringatan bahawa "${title}" perlu diservis pada ${due}. Sila maklumkan tarikh yang sesuai. Terima kasih.`,
    "zh-Hans": (title, due) =>
        `您好，提醒您“${title}”将于 ${due} 到期。请告知您的合适服务日期，谢谢。`,
};

export function MaintenanceContact({
    plan,
    base,
    demo,
}: {
    plan: RecordDetail;
    base: string;
    demo: Demo | null;
}) {
    const { locale, t } = useWords();
    const [previewLocale, setPreviewLocale] = useState<Locale>(locale);
    const [copied, setCopied] = useState(false);
    const form = useForm({
        channel: "email",
        result: "attempted",
        notes: "",
        due_on: plan.next_due ?? "",
        version: demo?.version,
    });
    const message = messages[previewLocale](
        plan.title ?? "",
        plan.next_due ?? "",
    );

    return (
        <section className="svc-fields">
            <details>
                <summary>{t("contact_preview")}</summary>
                <div className="svc-fields">
                    <p>{t("message_not_sent")}</p>
                    <label>
                        {t("language")}
                        <select
                            value={previewLocale}
                            onChange={(event) => {
                                setPreviewLocale(event.target.value as Locale);
                                setCopied(false);
                            }}
                        >
                            {Object.entries(languages).map(([key, name]) => (
                                <option key={key} value={key}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <textarea
                        value={message}
                        rows={4}
                        readOnly
                        aria-label={t("contact_preview")}
                    />
                    <div className="svc-actions">
                        <button
                            type="button"
                            className="svc-button"
                            onClick={async () => {
                                try {
                                    await navigator.clipboard.writeText(
                                        message,
                                    );
                                    setCopied(true);
                                } catch {
                                    setCopied(false);
                                }
                            }}
                        >
                            {t("copy_message")}
                        </button>
                        {copied && <span role="status">{t("copied")}</span>}
                    </div>
                </div>
            </details>
            {!plan.archived_at && (
                <form
                    className="svc-fields"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(
                            base + "/maintenance/" + plan.id + "/contact",
                            {
                                preserveScroll: true,
                                onSuccess: () => form.reset("notes"),
                            },
                        );
                    }}
                >
                    <h3>{t(demo ? "contact_simulate" : "contact_log")}</h3>
                    <div className="svc-form-grid">
                        <label>
                            {t("contact_channel")}
                            <select
                                value={form.data.channel}
                                onChange={(event) =>
                                    form.setData("channel", event.target.value)
                                }
                            >
                                {["email", "phone", "whatsapp"].map(
                                    (channel) => (
                                        <option key={channel} value={channel}>
                                            {t(channel)}
                                        </option>
                                    ),
                                )}
                            </select>
                        </label>
                        <label>
                            {t("contact_result")}
                            <select
                                value={form.data.result}
                                onChange={(event) =>
                                    form.setData("result", event.target.value)
                                }
                            >
                                {[
                                    "attempted",
                                    "reached",
                                    "follow_up",
                                    "declined",
                                ].map((result) => (
                                    <option key={result} value={result}>
                                        {t(result)}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <label>
                        {t("notes")}
                        <input
                            value={form.data.notes}
                            onChange={(event) =>
                                form.setData("notes", event.target.value)
                            }
                            maxLength={800}
                        />
                    </label>
                    <FieldErrors errors={form.errors} />
                    <div className="svc-actions">
                        <button
                            className="svc-button"
                            disabled={form.processing}
                        >
                            {t("save")}
                        </button>
                    </div>
                </form>
            )}
            {(plan.contacts?.length ?? 0) > 0 && (
                <ul className="svc-relations">
                    {plan.contacts?.map((contact) => (
                        <li key={contact.id}>
                            <span>
                                {contact.due_on} · {t(contact.channel)} ·{" "}
                                {t(contact.result)}
                                {contact.simulated &&
                                    " · " + t("contact_simulated")}
                            </span>
                            {contact.notes && <span>{contact.notes}</span>}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
