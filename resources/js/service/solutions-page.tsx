import { Link } from "@inertiajs/react";
import {
    ArrowDownRight,
    ArrowRight,
    Bot,
    ChartNoAxesCombined,
    CloudCog,
    Compass,
    LayoutTemplate,
    Monitor,
    PanelsTopLeft,
    PenTool,
    Plug,
    ShoppingBag,
    Smartphone,
    Workflow,
} from "lucide-react";
import { phase11Copy } from "./phase11-copy";
import type { Locale } from "./i18n";
import "../../css/solutions-page.css";

const groups = [
    {
        id: "customers",
        icons: [PanelsTopLeft, ShoppingBag, Smartphone, PenTool],
    },
    { id: "operations", icons: [LayoutTemplate, Monitor, Workflow, Bot] },
    { id: "systems", icons: [Plug, ChartNoAxesCombined, CloudCog, Compass] },
] as const;

type Service = [title: string, example: string];
type SolutionsCopy = {
    title: string;
    intro: string;
    contact: string;
    pricing: string;
    scope: string;
    groups: Record<
        (typeof groups)[number]["id"],
        {
            title: string;
            services: [Service, Service, Service, Service];
        }
    >;
};

const translations: Record<Locale, SolutionsCopy> = {
    en: {
        title: "Where does work slow down?",
        intro: "A missed booking. A stock count entered twice. A report that takes all morning. Bring one example to a free 30-minute call and we’ll explore what could change.",
        contact: "Discuss a project",
        pricing: "Scope and pricing",
        scope: "We check technical feasibility before accepting a project. Standard services have a starting price. For custom work, we prepare a quote based on the features, integrations and support you need.",
        groups: {
            customers: {
                title: "Customer experience",
                services: [
                    [
                        "Websites and web apps",
                        "Let guests compare rooms, check availability and request a booking on your hotel website.",
                    ],
                    [
                        "E-commerce",
                        "Give café customers a menu with add-ons, pickup times and an order summary.",
                    ],
                    [
                        "Mobile apps",
                        "Let students view their timetable and receive a notification when a class moves.",
                    ],
                    [
                        "UI and UX design",
                        "Test a shorter salon booking form with clients before building the new flow.",
                    ],
                ],
            },
            operations: {
                title: "Team operations",
                services: [
                    [
                        "Custom software",
                        "Turn a service request into a work order, assign a technician and collect the signed report.",
                    ],
                    [
                        "Desktop apps",
                        "Give dispatchers a desktop view of drivers, routes and deliveries awaiting collection.",
                    ],
                    [
                        "Business automation",
                        "Send low-stock requests to the right supervisor and remind them about pending approvals.",
                    ],
                    [
                        "AI assistants and chatbots",
                        "Use your own returns policy to draft replies and send exceptions to a staff member for review.",
                    ],
                ],
            },
            systems: {
                title: "Systems and support",
                services: [
                    [
                        "APIs and system integration",
                        "Sync orders from your online shop with inventory so staff enter each sale once.",
                    ],
                    [
                        "Dashboards and analytics",
                        "Compare repair times across sites and drill down to the jobs behind a delay.",
                    ],
                    [
                        "Cloud deployment and maintenance",
                        "Move a staff portal to the cloud and plan backups, updates and recovery tests.",
                    ],
                    [
                        "Technology consulting",
                        "Compare adapting your current booking tool with building a new system, including costs and trade-offs.",
                    ],
                ],
            },
        },
    },
    ms: {
        title: "Di mana kerja anda tersangkut?",
        intro: "Tempahan terlepas. Stok direkod dua kali. Laporan mengambil masa sepanjang pagi. Kongsikan satu contoh dalam sesi percuma selama 30 minit untuk kita cari jalan penyelesaian.",
        contact: "Bincangkan projek",
        pricing: "Skop dan harga",
        scope: "Kami menilai kebolehlaksanaan teknikal sebelum menerima projek. Perkhidmatan standard mempunyai harga permulaan. Untuk projek tersuai, kami menyediakan sebut harga berdasarkan ciri, integrasi dan sokongan yang anda perlukan.",
        groups: {
            customers: {
                title: "Pengalaman pelanggan",
                services: [
                    [
                        "Laman dan aplikasi web",
                        "Benarkan tetamu membandingkan bilik, menyemak kekosongan dan memohon tempahan di laman hotel anda.",
                    ],
                    [
                        "E-dagang",
                        "Sediakan menu kafe dengan pilihan tambahan, waktu pengambilan dan ringkasan pesanan.",
                    ],
                    [
                        "Aplikasi mudah alih",
                        "Pelajar boleh menyemak jadual dan menerima pemberitahuan jika waktu kelas berubah.",
                    ],
                    [
                        "Reka bentuk UI dan UX",
                        "Uji borang tempahan salun yang lebih ringkas bersama pelanggan sebelum membina sistem baharu.",
                    ],
                ],
            },
            operations: {
                title: "Operasi pasukan",
                services: [
                    [
                        "Perisian tersuai",
                        "Tukar permintaan servis kepada arahan kerja, tugaskan juruteknik dan kumpulkan laporan yang ditandatangani.",
                    ],
                    [
                        "Aplikasi desktop",
                        "Paparkan pemandu, laluan dan penghantaran yang menunggu pengambilan pada satu skrin untuk penyelaras.",
                    ],
                    [
                        "Automasi perniagaan",
                        "Hantar permintaan stok kepada penyelia yang bertanggungjawab dan ingatkan mereka tentang kelulusan tertunggak.",
                    ],
                    [
                        "Pembantu AI dan chatbot",
                        "Sediakan draf jawapan berdasarkan polisi pemulangan anda dan rujuk kes khas kepada kakitangan untuk semakan.",
                    ],
                ],
            },
            systems: {
                title: "Sistem dan sokongan",
                services: [
                    [
                        "API dan integrasi sistem",
                        "Segerakkan pesanan kedai dalam talian dengan inventori supaya setiap jualan direkod sekali sahaja.",
                    ],
                    [
                        "Papan pemuka dan analitik",
                        "Bandingkan tempoh pembaikan antara lokasi dan semak tugasan yang menyebabkan kelewatan.",
                    ],
                    [
                        "Pelaksanaan dan penyelenggaraan awan",
                        "Pindahkan portal kakitangan ke awan dan jadualkan sandaran, kemas kini serta ujian pemulihan.",
                    ],
                    [
                        "Perundingan teknologi",
                        "Bandingkan kos, kelebihan dan kekurangan antara mengubah suai sistem tempahan sedia ada dengan membina sistem baharu.",
                    ],
                ],
            },
        },
    },
    "zh-Hans": {
        title: "工作中，哪一步最耽误时间？",
        intro: "漏掉一笔预约、重复录入库存，或是花一整个上午整理报表？在免费的 30 分钟咨询中，分享一个实际例子，我们一起探讨如何改进。",
        contact: "洽谈项目",
        pricing: "项目范围与报价",
        scope: "承接项目前，我们会先评估技术可行性。标准服务设有起步价，定制项目则根据所需功能、系统集成和后续支持单独报价。",
        groups: {
            customers: {
                title: "客户体验",
                services: [
                    [
                        "网站与网页应用",
                        "让住客直接在酒店网站上比较房型、查询空房并提交预订申请。",
                    ],
                    [
                        "电子商务",
                        "为咖啡馆设计线上菜单，让顾客选择加料、安排取餐时间并核对订单。",
                    ],
                    [
                        "移动应用",
                        "让学生查看课表，并在上课时间有变时收到通知。",
                    ],
                    [
                        "界面与用户体验设计",
                        "先邀请顾客试用更简洁的美发预约表单，再开发新的预约流程。",
                    ],
                ],
            },
            operations: {
                title: "团队运营",
                services: [
                    [
                        "定制软件",
                        "将报修申请转为工单，指派技术人员，并收集客户签字确认的服务报告。",
                    ],
                    [
                        "桌面应用",
                        "让调度员在同一屏幕上查看司机、路线和待取货的订单。",
                    ],
                    [
                        "业务流程自动化",
                        "库存不足时，自动向负责的主管发送补货申请，并提醒处理待审批事项。",
                    ],
                    [
                        "AI 助手与聊天机器人",
                        "根据店内退货政策起草回复，遇到特殊情况时交由员工审核。",
                    ],
                ],
            },
            systems: {
                title: "系统与支持",
                services: [
                    [
                        "API 与系统集成",
                        "将网店订单同步到库存系统，员工只需录入一次销售记录。",
                    ],
                    [
                        "仪表板与数据分析",
                        "比较各服务站点的维修用时，查看哪些工单导致了延误。",
                    ],
                    [
                        "云端部署与维护",
                        "将员工门户迁移至云端，并安排定期备份、系统更新与恢复测试。",
                    ],
                    [
                        "技术咨询",
                        "比较改造现有预约工具与开发新系统的成本和利弊。",
                    ],
                ],
            },
        },
    },
};

export function SolutionsPage({
    locale,
    embedded = false,
}: {
    locale: Locale;
    embedded?: boolean;
}) {
    const Heading = embedded ? "h2" : "h1";
    const copy = translations[locale];
    const contact = (
        <Link href="/contact" className="svc-button primary">
            {copy.contact}
            <ArrowRight size={16} aria-hidden />
        </Link>
    );

    return (
        <div className="solutions-page">
            <header className="solutions-intro">
                <div>
                    <span className="solutions-label">Lynclave Solutions</span>
                    <Heading className="solutions-title">{copy.title}</Heading>
                    <p>{copy.intro}</p>
                    {contact}
                </div>
                <nav aria-label="Lynclave Solutions">
                    {groups.map(({ id }, index) => (
                        <a href={`#${id}`} key={id}>
                            <span aria-hidden>0{index + 1}</span>
                            {copy.groups[id].title}
                            <ArrowDownRight size={18} aria-hidden />
                        </a>
                    ))}
                </nav>
            </header>
            {groups.map(({ id, icons }, index) => (
                <section
                    key={id}
                    id={id}
                    aria-labelledby={`${id}-title`}
                    className="solutions-group"
                >
                    <h2 id={`${id}-title`}>
                        <span aria-hidden>0{index + 1}</span>
                        {copy.groups[id].title}
                    </h2>
                    <ul>
                        {copy.groups[id].services.map(([title, example], i) => {
                            const Icon = icons[i];
                            return (
                                <li key={title}>
                                    <Icon size={23} aria-hidden />
                                    <h3>{title}</h3>
                                    <span className="service-availability">
                                        {
                                            phase11Copy[locale].serviceLabels[
                                                id === "customers" && i === 2
                                                    ? 2
                                                    : (id === "customers" &&
                                                            i === 1) ||
                                                        (id === "operations" &&
                                                            (i === 1 ||
                                                                i === 3)) ||
                                                        (id === "systems" &&
                                                            i === 0)
                                                      ? 1
                                                      : 0
                                            ]
                                        }
                                    </span>
                                    <p>{example}</p>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
            <section className="solutions-pricing">
                <div>
                    <h2>{copy.pricing}</h2>
                    <p>{phase11Copy[locale].scope}</p>
                </div>
                {contact}
            </section>
        </div>
    );
}
