import { useRef, useState } from "react";
import { ArrowRight, Mail, MessageCircle, Copy } from "lucide-react";
import type { Locale } from "./i18n";
import { phase11Copy } from "./phase11-copy";
import "../../css/contact-page.css";
export type ContactChannels = {
    email?: string | null;
    whatsapp?: string | null;
    meeting?: string | null;
};
export const publicContact = {
    email: "lynclavepg@gmail.com",
    whatsapp: "60164269621",
};
const fieldIds = [
    "name",
    "reply",
    "problem",
    "organisation",
    "industry",
    "location",
    "users",
    "process",
    "tools",
    "outcome",
    "essential",
    "optional",
    "type",
    "integrations",
    "roles",
    "devices",
    "date",
    "notes",
] as const;
const groups = [
    [0, 1, 2, 3, 4, 5, 6],
    [7, 8, 9],
    [10, 11, 12, 13, 14, 15],
    [16, 17],
];
export function ContactPage({
    locale,
    channels,
}: {
    locale: Locale;
    channels: ContactChannels;
}) {
    const t = phase11Copy[locale];
    const [values, setValues] = useState<Record<string, string>>({});
    const [step, setStep] = useState(0),
        [call, setCall] = useState(false),
        [support, setSupport] = useState(false),
        [unsure, setUnsure] = useState(true),
        [edited, setEdited] = useState<string | null>(null),
        [feedback, setFeedback] = useState("");
    const title = useRef<HTMLHeadingElement>(null);
    const email = channels.email?.trim() || publicContact.email;
    const phone = (channels.whatsapp || publicContact.whatsapp).replace(
        /\D/g,
        "",
    );
    function go(n: number) {
        setStep(n);
        setFeedback("");
        requestAnimationFrame(() => {
            title.current?.focus();
            title.current?.scrollIntoView({
                block: "start",
                behavior: "instant",
            });
        });
    }
    function set(id: string, value: string) {
        setValues((v) => ({
            ...v,
            [id]: value,
            ...(id === "type" ? { followUp: "" } : {}),
        }));
        setEdited(null);
    }
    const followUpIndex = (
        { 1: 0, 2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 8: 6, 9: 7 } as Record<
            number,
            number
        >
    )[Number(values.type || 0)];
    const followUp =
        followUpIndex === undefined ? null : t.followUps[followUpIndex];
    const generated = [
        "Lynclave",
        ...fieldIds.flatMap((id, i) =>
            values[id]?.trim()
                ? [
                      t.fields[i] +
                          " — " +
                          (id === "type"
                              ? t.choices[Number(values[id])]
                              : values[id].trim()),
                  ]
                : [],
        ),
        ...(followUp && values.followUp?.trim()
            ? [followUp + " — " + values.followUp.trim()]
            : []),
        t.budget +
            " — " +
            (unsure ? t.uncertain : values.budget || t.uncertain),
        t.meeting + " — " + (call ? "✓" : "—"),
        t.support + " — " + (support ? "✓" : "—"),
    ].join("\n\n");
    const brief = edited ?? generated;
    async function copy() {
        try {
            await navigator.clipboard.writeText(brief);
            setFeedback(t.copied);
        } catch {
            setFeedback(t.manual);
        }
    }
    return (
        <section className="project-contact" aria-labelledby="contact-title">
            <div className="project-intro">
                <span>Lynclave · Penang</span>
                <h1 id="contact-title">
                    {locale === "en"
                        ? "Start a project"
                        : locale === "ms"
                          ? "Mulakan projek"
                          : "开始项目"}
                </h1>
                <p>{t.intro}</p>
                <div className="project-direct">
                    <a href={"mailto:" + email}>
                        <Mail size={18} />
                        {email}
                    </a>
                    <a
                        href={"https://wa.me/" + phone}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <MessageCircle size={18} />
                        WhatsApp · +60 16-426 9621
                    </a>
                    <p>{t.reply}</p>
                </div>
                <div className="project-call">
                    <div>
                        <h2>{t.call}</h2>
                        <p>{t.agenda}</p>
                    </div>
                </div>
            </div>
            <div className="project-editor">
                <ol className="project-progress" aria-label={t.review}>
                    {t.steps.map((label, i) => (
                        <li
                            key={label}
                            aria-current={step === i ? "step" : undefined}
                        >
                            <span>{i + 1}</span>
                            {label}
                        </li>
                    ))}
                </ol>
                <h2 ref={title} tabIndex={-1}>
                    {t.steps[step]}
                </h2>
                {step === 4 ? (
                    <>
                        <label>
                            {t.review}
                            <textarea
                                rows={16}
                                value={brief}
                                onChange={(e) => setEdited(e.target.value)}
                            />
                        </label>
                        <p>{t.send}</p>
                        <div className="project-actions">
                            <a
                                href={
                                    "mailto:" +
                                    email +
                                    "?subject=" +
                                    encodeURIComponent(
                                        "Lynclave · " +
                                            (values.organisation ||
                                                values.name ||
                                                t.review),
                                    ) +
                                    "&body=" +
                                    encodeURIComponent(brief)
                                }
                            >
                                <Mail size={17} />
                                {t.email}
                            </a>
                            <a
                                href={
                                    "https://wa.me/" +
                                    phone +
                                    "?text=" +
                                    encodeURIComponent(brief)
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <MessageCircle size={17} />
                                {t.whatsapp}
                            </a>
                            <button type="button" onClick={copy}>
                                <Copy size={17} />
                                {t.copy}
                            </button>
                            <button type="button" onClick={() => go(0)}>
                                {t.edit}
                            </button>
                        </div>
                        <p role="status">{feedback}</p>
                    </>
                ) : (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (
                                step === 0 &&
                                [0, 1, 2].some(
                                    (i) => !values[fieldIds[i]]?.trim(),
                                )
                            ) {
                                setFeedback(t.required);
                                return;
                            }
                            go(step + 1);
                        }}
                    >
                        <p>{step === 0 ? t.required : t.optional}</p>
                        {groups[step].map((i) => {
                            const id = fieldIds[i];
                            return (
                                <label key={id} htmlFor={id}>
                                    {t.fields[i]}
                                    {i < 3 ? " *" : ""}
                                    {id === "type" ? (
                                        <select
                                            id={id}
                                            value={values[id] || "0"}
                                            onChange={(e) =>
                                                set(id, e.target.value)
                                            }
                                        >
                                            {t.choices.map((c, n) => (
                                                <option key={c} value={n}>
                                                    {c}
                                                </option>
                                            ))}
                                        </select>
                                    ) : [
                                          "problem",
                                          "process",
                                          "outcome",
                                          "essential",
                                          "optional",
                                          "integrations",
                                          "notes",
                                      ].includes(id) ? (
                                        <textarea
                                            id={id}
                                            required={i < 3}
                                            rows={3}
                                            maxLength={900}
                                            value={values[id] || ""}
                                            onChange={(e) =>
                                                set(id, e.target.value)
                                            }
                                        />
                                    ) : (
                                        <input
                                            id={id}
                                            required={i < 3}
                                            maxLength={220}
                                            autoComplete={
                                                id === "name" ? "name" : "off"
                                            }
                                            value={values[id] || ""}
                                            onChange={(e) =>
                                                set(id, e.target.value)
                                            }
                                        />
                                    )}
                                </label>
                            );
                        })}
                        {step === 2 && followUp && (
                            <label>
                                {followUp}
                                <textarea
                                    rows={3}
                                    maxLength={900}
                                    value={values.followUp || ""}
                                    onChange={(e) =>
                                        set("followUp", e.target.value)
                                    }
                                />
                            </label>
                        )}
                        {step === 3 && (
                            <>
                                <label>
                                    {t.budget}
                                    <input
                                        type="number"
                                        min="0"
                                        step="any"
                                        disabled={unsure}
                                        value={values.budget || ""}
                                        onChange={(e) =>
                                            set("budget", e.target.value)
                                        }
                                    />
                                </label>
                                <label className="project-check">
                                    <input
                                        type="checkbox"
                                        checked={unsure}
                                        onChange={(e) =>
                                            setUnsure(e.target.checked)
                                        }
                                    />
                                    {t.uncertain}
                                </label>
                                <label className="project-check">
                                    <input
                                        type="checkbox"
                                        checked={call}
                                        onChange={(e) =>
                                            setCall(e.target.checked)
                                        }
                                    />
                                    {t.meeting}
                                </label>
                                <label className="project-check">
                                    <input
                                        type="checkbox"
                                        checked={support}
                                        onChange={(e) =>
                                            setSupport(e.target.checked)
                                        }
                                    />
                                    {t.support}
                                </label>
                            </>
                        )}
                        <p>{t.privacy}</p>
                        <p role="status">{feedback}</p>
                        <div className="project-actions">
                            <button type="submit">
                                {step === 3 ? t.review : t.next}
                                <ArrowRight size={18} />
                            </button>
                            {step > 0 && (
                                <button
                                    type="button"
                                    onClick={() => go(step - 1)}
                                >
                                    {t.back}
                                </button>
                            )}
                        </div>
                    </form>
                )}
            </div>
        </section>
    );
}
