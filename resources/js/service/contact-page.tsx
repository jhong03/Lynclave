import {
    ArrowRight,
    CalendarDays,
    Check,
    Copy,
    Mail,
    MessageCircle,
    PencilLine,
    Video,
} from "lucide-react";
import { useRef, useState } from "react";
import type { Locale } from "./i18n";
import "../../css/contact-page.css";

export type ContactChannels = {
    email?: string | null;
    whatsapp?: string | null;
    meeting?: string | null;
};

const copy = {
    en: {
        label: "Contact Lynclave",
        title: "Start a project",
        intro: "What takes up too much of your team’s time? Describe one task you’d like to improve.",
        call: "Free 30-minute consultation",
        agenda: "In an online call, we’ll walk through your current process, check what’s feasible and agree on a first step.",
        book: "Schedule a call",
        brief: "Project brief",
        name: "Name or organisation (optional)",
        topic: "What do you need?",
        topics: [
            "Help defining the project",
            "Website or app",
            "Automation or AI",
            "Integration or dashboard",
            "Lynclave product",
        ],
        details: "What would you like to change?",
        example:
            "We track bookings in two spreadsheets. We’d like one calendar that flags double bookings.",
        required: "Describe at least one change.",
        request: "Request a 30-minute online consultation",
        time: "Preferred day and time (optional)",
        timeExample: "Weekday mornings, Malaysia time",
        review: "Review brief",
        edit: "Edit brief",
        privacy:
            "This page prepares a draft only. Leave out passwords and private customer details.",
        offline:
            "Direct enquiries are currently unavailable. You can still prepare and copy your brief for later.",
        preview: "Review your brief",
        unsent: "Nothing has been sent or booked. You’ll send the message yourself in your chosen app.",
        email: "Draft email",
        whatsapp: "Open WhatsApp",
        copy: "Copy brief",
        copied: "Brief copied",
        manual: "Select the text above and copy it manually.",
    },
    ms: {
        label: "Hubungi Lynclave",
        title: "Mulakan projek",
        intro: "Tugas apa yang mengambil terlalu banyak masa pasukan anda? Ceritakan satu perkara yang ingin anda perbaiki.",
        call: "Konsultasi percuma selama 30 minit",
        agenda: "Dalam sesi dalam talian, kita akan meneliti proses semasa, menilai pilihan yang sesuai dan menentukan langkah pertama.",
        book: "Jadualkan sesi",
        brief: "Ringkasan projek",
        name: "Nama atau organisasi (pilihan)",
        topic: "Apa yang anda perlukan?",
        topics: [
            "Bantuan menentukan skop",
            "Laman web atau aplikasi",
            "Automasi atau AI",
            "Integrasi atau papan pemuka",
            "Produk Lynclave",
        ],
        details: "Apakah perubahan yang anda mahukan?",
        example:
            "Kami merekod tempahan dalam dua hamparan. Kami mahu satu kalendar yang mengesan pertindihan tempahan.",
        required: "Nyatakan sekurang-kurangnya satu perubahan.",
        request: "Mohon konsultasi dalam talian selama 30 minit",
        time: "Hari dan masa pilihan (jika ada)",
        timeExample: "Pagi hari bekerja, waktu Malaysia",
        review: "Semak ringkasan",
        edit: "Sunting ringkasan",
        privacy:
            "Halaman ini hanya menyediakan draf. Jangan sertakan kata laluan atau maklumat sulit pelanggan.",
        offline:
            "Pertanyaan terus belum tersedia. Anda masih boleh menyediakan dan menyalin ringkasan untuk kegunaan kemudian.",
        preview: "Semak ringkasan anda",
        unsent: "Mesej belum dihantar dan sesi belum ditempah. Hantar mesej sendiri melalui aplikasi pilihan anda.",
        email: "Draf e-mel",
        whatsapp: "Buka WhatsApp",
        copy: "Salin ringkasan",
        copied: "Ringkasan disalin",
        manual: "Pilih teks di atas dan salin secara manual.",
    },
    "zh-Hans": {
        label: "联系 Lynclave",
        title: "启动项目",
        intro: "团队把太多时间花在哪项工作上？从一件您想改进的事说起。",
        call: "免费咨询 30 分钟",
        agenda: "我们会在视频会议中一起梳理现有流程，评估可行性，再确定第一步。",
        book: "预约线上咨询",
        brief: "项目简报",
        name: "姓名或机构名称（选填）",
        topic: "您需要哪方面的帮助？",
        topics: [
            "梳理项目需求",
            "网站或应用程序",
            "自动化或人工智能",
            "系统集成或数据看板",
            "Lynclave 产品",
        ],
        details: "您希望改善什么？",
        example:
            "我们用两份电子表格记录预约，希望改用一个共享日历，并在预约冲突时收到提醒。",
        required: "请填写至少一项希望改善的内容。",
        request: "申请 30 分钟线上咨询",
        time: "方便的日期和时间（选填）",
        timeExample: "工作日上午，马来西亚时间",
        review: "查看简报",
        edit: "编辑简报",
        privacy: "本页仅生成草稿。请勿填写密码或客户隐私信息。",
        offline: "暂未开放直接咨询。您仍可生成并复制简报，留待稍后使用。",
        preview: "确认项目简报",
        unsent: "消息尚未发送，咨询也尚未预约。请在所选应用中自行发送消息。",
        email: "起草邮件",
        whatsapp: "打开 WhatsApp",
        copy: "复制简报",
        copied: "简报已复制",
        manual: "请选中上方文字并手动复制。",
    },
};

function meetingUrl(value?: string | null) {
    if (!value) return;
    try {
        const url = new URL(value);
        if (url.protocol === "https:" && !url.username && !url.password)
            return url.href;
    } catch {
        return;
    }
}

export function ContactPage({
    locale,
    channels,
}: {
    locale: Locale;
    channels: ContactChannels;
}) {
    const t = copy[locale];
    const [name, setName] = useState("");
    const [topic, setTopic] = useState(0);
    const [details, setDetails] = useState("");
    const [call, setCall] = useState(false);
    const [time, setTime] = useState("");
    const [review, setReview] = useState(false);
    const [feedback, setFeedback] = useState<"copied" | "manual" | null>(null);
    const message = useRef<HTMLTextAreaElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    const email = channels.email?.trim();
    const phone = channels.whatsapp?.trim();
    const hasEmail = email && /^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(email);
    const hasPhone = phone && /^[1-9]\d{6,14}$/.test(phone);
    const booking = meetingUrl(channels.meeting);
    const brief = [
        t.brief,
        name.trim(),
        t.topics[topic],
        details.trim(),
        call && t.request,
        call && time.trim(),
    ]
        .filter(Boolean)
        .join("\n\n");
    function togglePreview(next: boolean) {
        setReview(next);
        setFeedback(null);
        requestAnimationFrame(() => heading.current?.focus());
    }
    async function copyBrief() {
        try {
            await navigator.clipboard.writeText(brief);
            setFeedback("copied");
        } catch {
            message.current?.focus();
            message.current?.select();
            setFeedback("manual");
        }
    }

    return (
        <section className="project-contact" aria-labelledby="contact-title">
            <div className="project-intro">
                <span>
                    <MessageCircle size={17} aria-hidden />
                    {t.label}
                </span>
                <h1 id="contact-title">{t.title}</h1>
                <p>{t.intro}</p>
                <div className="project-call">
                    <CalendarDays aria-hidden size={23} />
                    <div>
                        <h2>{t.call}</h2>
                        <p>{t.agenda}</p>
                        {booking && (
                            <a
                                href={booking}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Video size={18} aria-hidden />
                                {t.book}
                            </a>
                        )}
                    </div>
                </div>
            </div>
            <div className="project-editor">
                <h2 ref={heading} tabIndex={-1}>
                    {review ? t.preview : t.brief}
                </h2>
                {!hasEmail && !hasPhone && <p>{t.offline}</p>}
                {review ? (
                    <>
                        <textarea
                            aria-label={t.brief}
                            ref={message}
                            readOnly
                            rows={11}
                            value={brief}
                        />
                        {(hasEmail || hasPhone) && <p>{t.unsent}</p>}
                        <div className="project-actions">
                            {hasEmail && (
                                <a
                                    href={`mailto:${email}?subject=${encodeURIComponent(t.brief)}&body=${encodeURIComponent(brief)}`}
                                >
                                    <Mail size={17} aria-hidden />
                                    {t.email}
                                </a>
                            )}
                            {hasPhone && (
                                <a
                                    href={`https://wa.me/${phone}?text=${encodeURIComponent(brief)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <MessageCircle size={17} aria-hidden />
                                    {t.whatsapp}
                                </a>
                            )}
                            <button type="button" onClick={copyBrief}>
                                {feedback === "copied" ? (
                                    <Check size={17} aria-hidden />
                                ) : (
                                    <Copy size={17} aria-hidden />
                                )}
                                {t.copy}
                            </button>
                            <button
                                type="button"
                                onClick={() => togglePreview(false)}
                            >
                                <PencilLine size={17} aria-hidden />
                                {t.edit}
                            </button>
                        </div>
                        <p role="status">{feedback && t[feedback]}</p>
                    </>
                ) : (
                    <form
                        autoComplete="off"
                        onSubmit={(event) => {
                            event.preventDefault();
                            togglePreview(true);
                        }}
                    >
                        <label>
                            {t.name}
                            <input
                                maxLength={80}
                                value={name}
                                onChange={(event) =>
                                    setName(event.target.value)
                                }
                            />
                        </label>
                        <label>
                            {t.topic}
                            <select
                                value={topic}
                                onChange={(event) =>
                                    setTopic(Number(event.target.value))
                                }
                            >
                                {t.topics.map((choice, index) => (
                                    <option key={choice} value={index}>
                                        {choice}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            {t.details}
                            <textarea
                                required
                                maxLength={600}
                                rows={4}
                                value={details}
                                placeholder={t.example}
                                onChange={(event) => {
                                    const field = event.currentTarget;
                                    field.setCustomValidity(
                                        field.value.trim() ? "" : t.required,
                                    );
                                    setDetails(field.value);
                                }}
                            />
                        </label>
                        <label className="project-check">
                            <input
                                type="checkbox"
                                checked={call}
                                onChange={(event) =>
                                    setCall(event.target.checked)
                                }
                            />
                            {t.request}
                        </label>
                        {call && (
                            <label>
                                {t.time}
                                <input
                                    maxLength={80}
                                    value={time}
                                    placeholder={t.timeExample}
                                    onChange={(event) =>
                                        setTime(event.target.value)
                                    }
                                />
                            </label>
                        )}
                        <p>{t.privacy}</p>
                        <div className="project-actions">
                            <button type="submit">
                                {t.review}
                                <ArrowRight size={18} aria-hidden />
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </section>
    );
}
