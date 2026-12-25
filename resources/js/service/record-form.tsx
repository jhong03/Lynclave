import { useForm } from "@inertiajs/react";
import { FieldErrors } from "./chrome";
import { useWords } from "./i18n";
import type { Demo, Option, Options, RecordDetail } from "./types";

type Editor = {
    base: string;
    section: string;
    options: Options;
    record?: RecordDetail;
    demo: Demo | null;
    timezone: string;
    close: () => void;
};
type FieldValue = string | string[];

const fields: Record<string, string[]> = {
    customers: ["name", "type", "email", "phone", "notes"],
    sites: ["name", "customer_id", "address"],
    equipment: [
        "name",
        "site_id",
        "category",
        "serial",
        "manufacturer",
        "model",
        "installed_on",
        "warranty_until",
    ],
    maintenance: [
        "title",
        "site_id",
        "equipment_id",
        "service",
        "interval_days",
        "next_due",
    ],
    jobs: [
        "title",
        "site_id",
        "service",
        "priority",
        "scheduled_at",
        "scheduled_until",
        "description",
    ],
};
const required = new Set([
    "title",
    "name",
    "type",
    "address",
    "category",
    "service",
    "priority",
    "site_id",
    "customer_id",
    "interval_days",
    "next_due",
]);
const labels: Record<string, string> = {
    customer_id: "customer",
    site_id: "site",
};
const inputTypes: Record<string, string> = {
    email: "email",
    phone: "tel",
    interval_days: "number",
    scheduled_at: "datetime-local",
    scheduled_until: "datetime-local",
    next_due: "date",
    installed_on: "date",
    warranty_until: "date",
};

function localDate(value: string, timezone: string) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return "";
    const parts = Object.fromEntries(
        new Intl.DateTimeFormat("en-CA", {
            timeZone: timezone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
        })
            .formatToParts(date)
            .map((part) => [part.type, part.value]),
    );
    return (
        parts.year +
        "-" +
        parts.month +
        "-" +
        parts.day +
        "T" +
        parts.hour +
        ":" +
        parts.minute
    );
}

export function RecordForm({
    base,
    section,
    options,
    record,
    demo,
    timezone,
    close,
}: Editor) {
    const { t } = useWords();
    const definition = fields[section] ?? [];
    const initial = Object.fromEntries(
        definition.map((key) => {
            const raw = record?.[key];
            const value =
                raw == null
                    ? key === "type"
                        ? "commercial"
                        : key === "priority"
                          ? "normal"
                          : ""
                    : String(raw);
            return [
                key,
                inputTypes[key] === "datetime-local" && value
                    ? localDate(value, timezone)
                    : value,
            ];
        }),
    );
    const form = useForm<Record<string, FieldValue>>({
        ...initial,
        version: String(demo?.version ?? ""),
        ...(section === "jobs"
            ? {
                  equipment: record?.assets?.map((asset) => asset.id) ?? [],
                  technicians: record?.team?.map((member) => member.id) ?? [],
              }
            : {}),
    });
    const siteEquipment = options.equipment.filter(
        (item) => item.site_id === form.data.site_id,
    );
    const choices: Record<string, Option[]> = {
        customer_id: options.customers,
        site_id: options.sites.map((site) => ({
            ...site,
            name:
                (options.customers.find(
                    (customer) => customer.id === site.customer_id,
                )?.name ?? "") +
                " · " +
                site.name,
        })),
        equipment_id: siteEquipment,
        type: ["commercial", "residential"].map((id) => ({ id, name: t(id) })),
        priority: ["low", "normal", "high", "urgent"].map((id) => ({
            id,
            name: t(id),
        })),
    };
    const root =
        section === "jobs" ? base + "/jobs" : base + "/catalogue/" + section;
    const setField = (key: string, value: string) => {
        form.setData((data) => ({
            ...data,
            [key]: value,
            ...(key === "site_id" && section === "jobs"
                ? { equipment: [] }
                : {}),
            ...(key === "site_id" && section === "maintenance"
                ? { equipment_id: "" }
                : {}),
        }));
    };

    return (
        <form
            className="svc-fields"
            onSubmit={(event) => {
                event.preventDefault();
                form.post(root + (record ? "/" + record.id : ""), {
                    preserveScroll: true,
                    onSuccess: close,
                });
            }}
        >
            <div className="svc-form-grid">
                {definition.map((key) => {
                    const shared = {
                        name: key,
                        value: String(form.data[key] ?? ""),
                        required: required.has(key),
                        onChange: (
                            event: React.ChangeEvent<
                                | HTMLInputElement
                                | HTMLSelectElement
                                | HTMLTextAreaElement
                            >,
                        ) => setField(key, event.target.value),
                    };
                    return (
                        <label key={key}>
                            {t(labels[key] ?? key)}
                            {choices[key] ? (
                                <select
                                    {...shared}
                                    disabled={
                                        !!record &&
                                        section !== "jobs" &&
                                        ["customer_id", "site_id"].includes(key)
                                    }
                                >
                                    <option value="">{t("select")}</option>
                                    {choices[key].map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            ) : ["notes", "description", "address"].includes(
                                  key,
                              ) ? (
                                <textarea
                                    {...shared}
                                    rows={3}
                                    maxLength={key === "address" ? 700 : 2000}
                                />
                            ) : (
                                <input
                                    {...shared}
                                    type={inputTypes[key] ?? "text"}
                                    min={
                                        key === "interval_days" ? 1 : undefined
                                    }
                                    max={
                                        key === "interval_days"
                                            ? 3650
                                            : undefined
                                    }
                                />
                            )}
                        </label>
                    );
                })}
            </div>
            {section === "jobs" && (
                <div className="svc-form-grid">
                    {[
                        {
                            key: "equipment",
                            label: "equipment",
                            items: siteEquipment,
                        },
                        {
                            key: "technicians",
                            label: "team",
                            items: options.technicians,
                        },
                    ].map(({ key, label, items }) => (
                        <fieldset key={key}>
                            <legend>{t(label)}</legend>
                            {items.length === 0 && (
                                <p className="svc-muted">{t("empty")}</p>
                            )}
                            {items.map((item) => (
                                <label key={item.id} className="svc-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={(
                                            form.data[key] as string[]
                                        ).includes(item.id)}
                                        onChange={(event) => {
                                            const values = form.data[
                                                key
                                            ] as string[];
                                            form.setData(
                                                key,
                                                event.target.checked
                                                    ? [...values, item.id]
                                                    : values.filter(
                                                          (value) =>
                                                              value !== item.id,
                                                      ),
                                            );
                                        }}
                                    />
                                    {item.name}
                                </label>
                            ))}
                        </fieldset>
                    ))}
                </div>
            )}
            <FieldErrors errors={form.errors} />
            <div className="svc-actions">
                <button
                    className="svc-button primary"
                    disabled={form.processing}
                >
                    {t("save")}
                </button>
                <button className="svc-button" type="button" onClick={close}>
                    {t("close")}
                </button>
            </div>
        </form>
    );
}
