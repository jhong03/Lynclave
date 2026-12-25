import { Head, Link, router, useForm } from "@inertiajs/react";
import {
    Activity,
    CalendarDays,
    ClipboardList,
    Clock3,
    Gauge,
    MapPin,
    Plus,
    Search,
    Users,
    Wrench,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Brand, Preferences, FieldErrors } from "@/service/chrome";
import { useWords } from "@/service/i18n";
import { JobDetail, RelatedJobs } from "@/service/job-detail";
import { MaintenanceContact } from "@/service/maintenance-contact";
import { RecordForm } from "@/service/record-form";
import {
    statuses,
    type Demo,
    type Options,
    type Pager,
    type RecordDetail,
    type Row,
} from "@/service/types";

type Props = {
    workspace: string;
    timezone: string;
    role: string;
    base: string;
    section: string;
    sections: string[];
    listing: Row[] | Pager;
    record: RecordDetail | null;
    query: { q?: string; status?: string; sort?: string };
    metrics: Record<string, number>;
    today: string;
    manager: boolean;
    demo: Demo | null;
    options: Options | null;
};
const icons = {
    dashboard: Gauge,
    jobs: ClipboardList,
    calendar: CalendarDays,
    customers: Users,
    sites: MapPin,
    equipment: Wrench,
    maintenance: Activity,
};
const metricIcons = {
    today: CalendarDays,
    open_jobs: ClipboardList,
    completed: Activity,
    overdue: Clock3,
};
const newLabels: Record<string, string> = {
    jobs: "new_job",
    customers: "new_customer",
    sites: "new_site",
    equipment: "new_equipment",
    maintenance: "new_maintenance",
};

function DemoBar({ demo, base }: { demo: Demo; base: string }) {
    const { t } = useWords();
    const form = useForm({ version: demo.version, persona: demo.persona });
    const [now, setNow] = useState(Date.now());
    const deadline = Math.min(
        Date.parse(demo.expiresAt),
        Date.parse(demo.idleUntil),
    );
    const minutes = Math.max(0, Math.ceil((deadline - now) / 60000));
    useEffect(() => {
        const tick = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(tick);
    }, []);
    useEffect(() => {
        if (minutes === 0) router.visit("/demo/expired", { replace: true });
    }, [minutes]);
    return (
        <div className="svc-demo">
            <div className="svc-demo-controls">
                <span className="svc-demo-tag">{t("sample_data")}</span>
                <span
                    className={
                        minutes <= 5 ? "svc-countdown urgent" : "svc-countdown"
                    }
                    aria-live={minutes <= 15 ? "polite" : "off"}
                >
                    {t("expires")} <strong>{minutes}</strong>
                </span>
                <label className="svc-role">
                    {t("persona")}
                    <select
                        value={form.data.persona}
                        disabled={form.processing}
                        onChange={(event) => {
                            const persona = event.target.value;
                            form.setData("persona", persona);
                            form.transform((data) => ({
                                ...data,
                                version: demo.version,
                                persona,
                            }));
                            form.post(base + "/persona", {
                                preserveState: false,
                            });
                        }}
                    >
                        {Object.entries(demo.personas).map(([value, role]) => (
                            <option value={value} key={value}>
                                {t(role)}
                                {value.startsWith("technician-")
                                    ? " " + value.slice(-1)
                                    : ""}
                            </option>
                        ))}
                    </select>
                </label>
                {demo.resetAllowed && (
                    <button
                        className="svc-button"
                        onClick={() => {
                            if (window.confirm(t("reset_confirm")))
                                router.post(
                                    base + "/reset",
                                    { version: demo.version },
                                    { preserveState: false },
                                );
                        }}
                    >
                        {t("reset")}
                    </button>
                )}
                <button
                    className="svc-button"
                    onClick={() =>
                        router.post(base + "/exit", { version: demo.version })
                    }
                >
                    {t("exit")}
                </button>
            </div>
            <details>
                <summary>{t("guide")}</summary>
                <p>{t("guide_intro")}</p>
            </details>
            <FieldErrors errors={form.errors} />
        </div>
    );
}

function RecordList({
    rows,
    base,
    target,
    timezone,
}: {
    rows: Row[];
    base: string;
    target: string;
    timezone: string;
}) {
    const { locale, t } = useWords();
    if (!rows.length) return <p className="svc-empty">{t("empty")}</p>;
    return (
        <ul className="svc-records">
            {rows.map((row) => {
                const when = row.scheduled_at
                    ? new Intl.DateTimeFormat(locale, {
                          timeZone: timezone,
                          dateStyle: "medium",
                          timeStyle: "short",
                      }).format(new Date(row.scheduled_at))
                    : row.next_due;
                return (
                    <li key={row.id}>
                        <Link
                            className="svc-record-link"
                            href={base + "/" + target + "?record=" + row.id}
                        >
                            <span className="svc-record-primary">
                                <strong>{row.title ?? row.name}</strong>
                                {row.number && (
                                    <small className="svc-mono">
                                        {row.number}
                                    </small>
                                )}
                            </span>
                            <span className="svc-record-secondary">
                                {when ??
                                    row.category ??
                                    (row.type ? t(row.type) : row.address)}
                            </span>
                            {row.status && (
                                <span className={"svc-status " + row.status}>
                                    {t(row.status)}
                                </span>
                            )}
                            {row.priority && !row.status && (
                                <span>{t(row.priority)}</span>
                            )}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}

export default function Operations(props: Props) {
    const {
        workspace,
        timezone,
        role,
        base,
        section,
        sections,
        listing,
        record,
        query,
        metrics,
        today,
        manager,
        demo,
        options,
    } = props;
    const { t, locale, notice } = useWords();
    const [editing, setEditing] = useState(false);
    const search = useForm({
        q: query.q ?? "",
        status: query.status ?? "",
        sort: query.sort ?? (section === "maintenance" ? "asc" : "desc"),
    });
    const listPath = base + (section === "dashboard" ? "" : "/" + section);
    const pager = Array.isArray(listing) ? null : listing;
    const rows = Array.isArray(listing) ? listing : listing.data;
    const searchEnabled = section !== "dashboard" && section !== "calendar";
    const canEdit =
        manager &&
        !record?.archived_at &&
        (section !== "jobs" ||
            ["draft", "scheduled", "assigned"].includes(
                record?.status ?? "draft",
            ));

    return (
        <div className="svc-application">
            <Head title={t(section)} />
            <a className="svc-skip" href="#operations-content">
                {t("skip")}
            </a>
            <aside className="svc-sidebar">
                <Brand />
                <div className="svc-workspace">
                    <small>{t("workspace")}</small>
                    <strong>{workspace}</strong>
                </div>
                <nav aria-label={t("workspace")}>
                    {sections.map((item) => {
                        const Icon = icons[item as keyof typeof icons];
                        return (
                            <Link
                                key={item}
                                aria-current={
                                    item === section ? "page" : undefined
                                }
                                href={
                                    base +
                                    (item === "dashboard" ? "" : "/" + item)
                                }
                            >
                                <Icon size={17} aria-hidden />
                                {t(item)}
                            </Link>
                        );
                    })}
                </nav>
                {!demo && role === "owner" && (
                    <Link className="svc-button" href="/work/team">
                        {t("workspace_team")}
                    </Link>
                )}
                {!demo && (
                    <Link className="svc-button" href="/workspace">
                        {t("switch_workspace")}
                    </Link>
                )}
            </aside>
            <div className="svc-work">
                <header className="svc-top">
                    <span>{t(section)}</span>
                    <Preferences />
                    {!demo && (
                        <button
                            className="svc-button"
                            onClick={() => router.post("/logout")}
                        >
                            {t("sign_out")}
                        </button>
                    )}
                </header>
                <main className="svc-content" id="operations-content">
                    {demo && (
                        <DemoBar key={demo.version} demo={demo} base={base} />
                    )}
                    {notice && (
                        <p className="svc-notice" role="status">
                            {notice}
                        </p>
                    )}
                    <div className="svc-page-heading">
                        <div>
                            {section === "dashboard" && (
                                <p className="svc-muted">
                                    {new Intl.DateTimeFormat(locale, {
                                        dateStyle: "full",
                                        timeZone: "UTC",
                                    }).format(new Date(today + "T12:00:00Z"))}
                                </p>
                            )}
                            <h1>
                                {record
                                    ? (record.title ?? record.name)
                                    : t(section)}
                            </h1>
                        </div>
                        {!record &&
                            manager &&
                            options &&
                            newLabels[section] && (
                                <button
                                    className="svc-button primary"
                                    onClick={() => setEditing(!editing)}
                                >
                                    <Plus size={17} aria-hidden />
                                    {t(newLabels[section])}
                                </button>
                            )}
                        {!record && section === "dashboard" && manager && (
                            <Link
                                className="svc-button primary"
                                href={base + "/jobs?new=1"}
                            >
                                <Plus size={17} aria-hidden />
                                {t("new_job")}
                            </Link>
                        )}
                        {record && (
                            <Link className="svc-button" href={listPath}>
                                {t("back")}
                            </Link>
                        )}
                    </div>

                    {section === "dashboard" && (
                        <div className="svc-metrics">
                            {Object.entries(metrics).map(([key, count]) => {
                                const Icon =
                                    metricIcons[
                                        key as keyof typeof metricIcons
                                    ];
                                return (
                                    <div key={key}>
                                        <span>
                                            <Icon size={17} aria-hidden />
                                            {t(key)}
                                        </span>
                                        <strong>
                                            {new Intl.NumberFormat(
                                                locale,
                                            ).format(count)}
                                        </strong>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {options &&
                        (editing ||
                            (!record &&
                                typeof window !== "undefined" &&
                                new URLSearchParams(window.location.search).get(
                                    "new",
                                ) === "1")) && (
                            <section className="svc-panel">
                                <h2>
                                    {record ? t("edit") : t(newLabels[section])}
                                </h2>
                                <RecordForm
                                    base={base}
                                    section={section}
                                    options={options}
                                    record={record ?? undefined}
                                    demo={demo}
                                    timezone={timezone}
                                    close={() => {
                                        setEditing(false);
                                        if (
                                            new URLSearchParams(
                                                window.location.search,
                                            ).has("new")
                                        )
                                            router.get(listPath);
                                    }}
                                />
                            </section>
                        )}

                    {record ? (
                        <article className="svc-panel svc-detail">
                            <div className="svc-actions">
                                {record.status && (
                                    <span
                                        className={
                                            "svc-status " + record.status
                                        }
                                    >
                                        {t(record.status)}
                                    </span>
                                )}
                                {record.number && (
                                    <span className="svc-mono">
                                        {record.number}
                                    </span>
                                )}
                                {canEdit && (
                                    <button
                                        className="svc-button"
                                        onClick={() => setEditing(!editing)}
                                    >
                                        {t("edit")}
                                    </button>
                                )}
                                {canEdit && section !== "jobs" && (
                                    <button
                                        className="svc-button"
                                        onClick={() => {
                                            if (
                                                window.confirm(
                                                    t("archive_confirm"),
                                                )
                                            )
                                                router.delete(
                                                    base +
                                                        "/catalogue/" +
                                                        section +
                                                        "/" +
                                                        record.id,
                                                    {
                                                        data: {
                                                            version:
                                                                demo?.version,
                                                        },
                                                        onSuccess: () =>
                                                            router.get(
                                                                listPath,
                                                            ),
                                                    },
                                                );
                                        }}
                                    >
                                        {t("archive")}
                                    </button>
                                )}
                            </div>
                            {section === "jobs" ? (
                                <JobDetail
                                    key={record.id + ":" + record.status}
                                    job={record}
                                    base={base}
                                    role={role}
                                    demo={demo}
                                />
                            ) : (
                                <>
                                    <dl className="svc-detail-grid">
                                        {[
                                            "type",
                                            "email",
                                            "phone",
                                            "address",
                                            "category",
                                            "serial",
                                            "manufacturer",
                                            "model",
                                            "installed_on",
                                            "warranty_until",
                                            "service",
                                            "interval_days",
                                            "next_due",
                                            "notes",
                                        ].map((key) =>
                                            record[key] == null ||
                                            record[key] === "" ? null : (
                                                <div key={key}>
                                                    <dt>{t(key)}</dt>
                                                    <dd>
                                                        {key === "type"
                                                            ? t(
                                                                  String(
                                                                      record[
                                                                          key
                                                                      ],
                                                                  ),
                                                              )
                                                            : String(
                                                                  record[key],
                                                              )}
                                                    </dd>
                                                </div>
                                            ),
                                        )}
                                    </dl>
                                    {record.site && (
                                        <p>
                                            {record.site.name} ·{" "}
                                            {record.site.address}
                                        </p>
                                    )}
                                    {record.sites && (
                                        <section>
                                            <h3>{t("sites")}</h3>
                                            <ul className="svc-relations">
                                                {record.sites.map((site) => (
                                                    <li key={site.id}>
                                                        <Link
                                                            href={
                                                                base +
                                                                "/sites?record=" +
                                                                site.id
                                                            }
                                                        >
                                                            {site.name}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </section>
                                    )}
                                    {record.jobs && (
                                        <RelatedJobs
                                            jobs={record.jobs}
                                            base={base}
                                        />
                                    )}
                                    {record.qr_token && !record.archived_at && (
                                        <section className="svc-print-target">
                                            <h3>{t("qr")}</h3>
                                            <img
                                                width={170}
                                                height={170}
                                                src={
                                                    base +
                                                    "/q/" +
                                                    record.qr_token +
                                                    "?image=1"
                                                }
                                                alt={
                                                    t("qr") +
                                                    " · " +
                                                    record.name
                                                }
                                            />
                                            <div className="svc-actions">
                                                <button
                                                    className="svc-button"
                                                    onClick={() =>
                                                        window.print()
                                                    }
                                                >
                                                    {t("print")}
                                                </button>
                                                {manager && (
                                                    <button
                                                        className="svc-button"
                                                        onClick={() =>
                                                            router.post(
                                                                base +
                                                                    "/equipment/" +
                                                                    record.id +
                                                                    "/rotate",
                                                                {
                                                                    version:
                                                                        demo?.version,
                                                                },
                                                            )
                                                        }
                                                    >
                                                        {t("rotate_qr")}
                                                    </button>
                                                )}
                                            </div>
                                        </section>
                                    )}
                                    {section === "maintenance" && manager && (
                                        <MaintenanceContact
                                            key={
                                                record.id +
                                                ":" +
                                                record.next_due
                                            }
                                            plan={record}
                                            base={base}
                                            demo={demo}
                                        />
                                    )}
                                    {section === "maintenance" &&
                                        manager &&
                                        !record.archived_at && (
                                            <button
                                                className="svc-button primary"
                                                onClick={() =>
                                                    router.post(
                                                        base +
                                                            "/maintenance/" +
                                                            record.id +
                                                            "/repeat",
                                                        {
                                                            due_on: record.next_due,
                                                            version:
                                                                demo?.version,
                                                        },
                                                    )
                                                }
                                            >
                                                {t("repeat_job")}
                                            </button>
                                        )}
                                </>
                            )}
                        </article>
                    ) : (
                        <section className="svc-panel">
                            {section === "dashboard" && (
                                <h2>{t("upcoming")}</h2>
                            )}
                            {searchEnabled && (
                                <form
                                    className="svc-search"
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        search.get(listPath);
                                    }}
                                >
                                    <label className="svc-searchbox">
                                        <Search size={16} aria-hidden />
                                        <input
                                            value={search.data.q}
                                            aria-label={t("search")}
                                            placeholder={t("search")}
                                            maxLength={100}
                                            onChange={(event) =>
                                                search.setData(
                                                    "q",
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    </label>
                                    {section === "jobs" && (
                                        <select
                                            value={search.data.status}
                                            aria-label={t("status")}
                                            onChange={(event) =>
                                                search.setData(
                                                    "status",
                                                    event.target.value,
                                                )
                                            }
                                        >
                                            <option value="">{t("all")}</option>
                                            {statuses.map((status) => (
                                                <option
                                                    value={status}
                                                    key={status}
                                                >
                                                    {t(status)}
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                    <select
                                        value={search.data.sort}
                                        aria-label={t("sort")}
                                        onChange={(event) =>
                                            search.setData(
                                                "sort",
                                                event.target.value,
                                            )
                                        }
                                    >
                                        {["asc", "desc"].map((order) => (
                                            <option key={order} value={order}>
                                                {t(order)}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        className="svc-button"
                                        disabled={search.processing}
                                    >
                                        {t("search")}
                                    </button>
                                </form>
                            )}
                            <RecordList
                                rows={rows}
                                base={base}
                                target={
                                    ["dashboard", "calendar"].includes(section)
                                        ? "jobs"
                                        : section
                                }
                                timezone={timezone}
                            />
                            {pager && pager.last_page > 1 && (
                                <div className="svc-pagination">
                                    {pager.prev_page_url && (
                                        <Link
                                            className="svc-button"
                                            href={pager.prev_page_url}
                                        >
                                            {t("previous")}
                                        </Link>
                                    )}
                                    <span>
                                        {t("page")} {pager.current_page} /{" "}
                                        {pager.last_page}
                                    </span>
                                    {pager.next_page_url && (
                                        <Link
                                            className="svc-button"
                                            href={pager.next_page_url}
                                        >
                                            {t("next")}
                                        </Link>
                                    )}
                                </div>
                            )}
                        </section>
                    )}
                </main>
            </div>
        </div>
    );
}
