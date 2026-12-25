import { Link, router, useForm } from "@inertiajs/react";
import { FieldErrors } from "./chrome";
import { languages, useWords, type Locale } from "./i18n";
import type { Demo, RecordDetail } from "./types";

export function JobDetail({
    job,
    base,
    role,
    demo,
}: {
    job: RecordDetail;
    base: string;
    role: string;
    demo: Demo | null;
}) {
    const { locale, t } = useWords();
    const editable = role !== "viewer";
    const path = base + "/jobs/" + job.id;
    const form = useForm({
        answers: job.answers ?? [],
        notes: job.completion_notes ?? "",
        evidence: "",
        status: "",
        version: demo?.version,
    });
    const report = useForm({ locale, version: demo?.version });
    const working = ["in_progress", "on_hold"].includes(job.status ?? "");

    const submit = (status: string) => {
        form.transform((data) => ({ ...data, status }));
        form.post(path + "/execute", {
            preserveScroll: true,
            onSuccess: () => form.setData("evidence", ""),
        });
    };

    return (
        <>
            <dl className="svc-detail-grid">
                {job.customer && (
                    <div>
                        <dt>{t("customer")}</dt>
                        <dd>{job.customer.name}</dd>
                    </div>
                )}
                {job.site && (
                    <div>
                        <dt>{t("site")}</dt>
                        <dd>
                            {job.site.name}
                            <small>{job.site.address}</small>
                        </dd>
                    </div>
                )}
                {(job.assets?.length ?? 0) > 0 && (
                    <div>
                        <dt>{t("equipment")}</dt>
                        <dd>
                            {job.assets?.map((item) => item.name).join(", ")}
                        </dd>
                    </div>
                )}
                {(job.team?.length ?? 0) > 0 && (
                    <div>
                        <dt>{t("team")}</dt>
                        <dd>{job.team?.map((item) => item.name).join(", ")}</dd>
                    </div>
                )}
            </dl>
            {typeof job.description === "string" && <p>{job.description}</p>}
            {editable && job.status === "assigned" && (
                <button
                    className="svc-button primary"
                    disabled={form.processing}
                    onClick={() => submit("in_progress")}
                >
                    {t("start_job")}
                </button>
            )}
            {editable && working && (
                <form
                    className="svc-fields"
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit(job.status ?? "");
                    }}
                >
                    <fieldset>
                        <legend>{t("checklist")}</legend>
                        {Object.entries(job.checklist ?? {}).map(
                            ([id, label]) => (
                                <label key={id} className="svc-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={form.data.answers.includes(id)}
                                        onChange={(event) =>
                                            form.setData(
                                                "answers",
                                                event.target.checked
                                                    ? [...form.data.answers, id]
                                                    : form.data.answers.filter(
                                                          (answer) =>
                                                              answer !== id,
                                                      ),
                                            )
                                        }
                                    />
                                    {t(label)}
                                </label>
                            ),
                        )}
                    </fieldset>
                    <label>
                        {t("notes")}
                        <textarea
                            value={form.data.notes}
                            maxLength={3000}
                            onChange={(event) =>
                                form.setData("notes", event.target.value)
                            }
                            rows={3}
                        />
                    </label>
                    {demo && (
                        <label>
                            {t("evidence")}
                            <select
                                value={form.data.evidence}
                                onChange={(event) =>
                                    form.setData("evidence", event.target.value)
                                }
                            >
                                <option value="">{t("select")}</option>
                                {["inspection", "condition", "completion"].map(
                                    (sample) => (
                                        <option key={sample} value={sample}>
                                            {t("evidence_" + sample)}
                                        </option>
                                    ),
                                )}
                            </select>
                        </label>
                    )}
                    <div className="svc-actions">
                        {job.status === "in_progress" && (
                            <button
                                className="svc-button primary"
                                type="button"
                                disabled={form.processing}
                                onClick={() => submit("completed")}
                            >
                                {t("complete_job")}
                            </button>
                        )}
                        <button
                            className="svc-button"
                            disabled={form.processing}
                        >
                            {t("save_progress")}
                        </button>
                        <button
                            className="svc-button"
                            type="button"
                            disabled={form.processing}
                            onClick={() =>
                                submit(
                                    job.status === "on_hold"
                                        ? "in_progress"
                                        : "on_hold",
                                )
                            }
                        >
                            {t(
                                job.status === "on_hold"
                                    ? "resume_job"
                                    : "hold_job",
                            )}
                        </button>
                    </div>
                </form>
            )}
            <FieldErrors errors={form.errors} />
            {editable &&
                role !== "technician" &&
                !["completed", "cancelled"].includes(job.status ?? "") && (
                    <button
                        className="svc-button"
                        disabled={form.processing}
                        onClick={() => {
                            if (window.confirm(t("confirm_cancel")))
                                submit("cancelled");
                        }}
                    >
                        {t("cancel_job")}
                    </button>
                )}
            {(job.evidence?.length ?? 0) > 0 && (
                <section>
                    <h3>{t("evidence")}</h3>
                    <ul>
                        {job.evidence?.map((sample) => (
                            <li key={sample}>{t("evidence_" + sample)}</li>
                        ))}
                    </ul>
                </section>
            )}
            {job.status === "completed" && (
                <section className="svc-fields">
                    <h3>{t("report")}</h3>
                    {job.completion_notes && <p>{job.completion_notes}</p>}
                    {job.reports?.map((item) => (
                        <div className="svc-simple-row" key={item.id}>
                            <span>
                                {languages[item.locale as Locale]} ·{" "}
                                {item.version} · {t(item.status)}
                            </span>
                            {item.status === "ready" && (
                                <a
                                    className="svc-button"
                                    href={base + "/reports/" + item.id}
                                >
                                    {t("download")}
                                </a>
                            )}
                        </div>
                    ))}
                    {editable && (!demo || demo.pdfAllowed) && (
                        <form
                            className="svc-actions"
                            onSubmit={(event) => {
                                event.preventDefault();
                                report.post(path + "/report", {
                                    preserveScroll: true,
                                });
                            }}
                        >
                            <select
                                value={report.data.locale}
                                aria-label={t("language")}
                                onChange={(event) =>
                                    report.setData(
                                        "locale",
                                        event.target.value as Locale,
                                    )
                                }
                            >
                                {Object.entries(languages).map(
                                    ([id, label]) => (
                                        <option value={id} key={id}>
                                            {label}
                                        </option>
                                    ),
                                )}
                            </select>
                            <button
                                className="svc-button primary"
                                disabled={report.processing}
                            >
                                {t("generate")}
                            </button>
                            <button
                                className="svc-button"
                                type="button"
                                onClick={() =>
                                    router.reload({ only: ["record"] })
                                }
                            >
                                {t("refresh")}
                            </button>
                            <FieldErrors errors={report.errors} />
                        </form>
                    )}
                </section>
            )}
            {(job.history?.length ?? 0) > 0 && (
                <details>
                    <summary>{t("history")}</summary>
                    <ul>
                        {job.history?.map((event, i) => (
                            <li key={event.created_at + i}>
                                {t(event.status)}
                                {event.reason ? " · " + event.reason : ""}
                            </li>
                        ))}
                    </ul>
                </details>
            )}
        </>
    );
}

export function RelatedJobs({
    jobs,
    base,
}: {
    jobs: NonNullable<RecordDetail["jobs"]>;
    base: string;
}) {
    const { t } = useWords();
    return (
        <section>
            <h3>{t("history")}</h3>
            {jobs.length ? (
                <ul className="svc-relations">
                    {jobs.map((job) => (
                        <li key={job.id}>
                            <Link href={base + "/jobs?record=" + job.id}>
                                {job.title}
                            </Link>
                            <span>{t(job.status ?? "")}</span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="svc-muted">{t("empty")}</p>
            )}
        </section>
    );
}
