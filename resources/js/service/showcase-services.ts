import {
    Bot,
    CalendarDays,
    ChartNoAxesCombined,
    PanelsTopLeft,
    Plug,
    Workflow,
} from "lucide-react";
import type { Locale } from "./i18n";

export const serviceIcons = {
    portals: PanelsTopLeft,
    bookings: CalendarDays,
    automation: Workflow,
    ai: Bot,
    integrations: Plug,
    reporting: ChartNoAxesCombined,
};

type Service = keyof typeof serviceIcons;
type ServicesCopy = {
    navigation: string;
    heading: string;
    description: string;
    items: Record<Service, { title: string; detail: string; example: string }>;
};

export const servicesCopy: Record<Locale, ServicesCopy> = {
    en: {
        navigation: "Explore services",
        heading: "What Lynclave can build",
        description:
            "Choose a starting point based on the work your team handles every day.",
        items: {
            portals: {
                title: "Custom web apps & portals",
                detail: "Give customers and staff a shared place to submit requests, track progress, and find records.",
                example: "Customer portals · Internal workspaces",
            },
            bookings: {
                title: "Booking & scheduling systems",
                detail: "Manage availability, waitlists, and staff assignments in one schedule.",
                example: "Salon appointments · Class enrolment",
            },
            automation: {
                title: "Workflow automation",
                detail: "Connect everyday handoffs with reminders, approvals, and escalation rules.",
                example: "Stock requests · Shift handovers",
            },
            ai: {
                title: "AI assistants",
                detail: "Help teams sort enquiries and draft replies using their own reference material, with staff approval before sending.",
                example: "Enquiry triage · Staff knowledge search",
            },
            integrations: {
                title: "System integrations",
                detail: "Pass records and status updates between the tools your team already uses.",
                example: "Order imports · Status updates",
            },
            reporting: {
                title: "Dashboards & reporting",
                detail: "Show what is open, overdue, or complete and export the records people need.",
                example: "Service reports · Operations dashboards",
            },
        },
    },
    ms: {
        navigation: "Terokai perkhidmatan",
        heading: "Penyelesaian yang boleh dibina oleh Lynclave",
        description: "Pilih perkhidmatan mengikut tugasan harian pasukan anda.",
        items: {
            portals: {
                title: "Aplikasi web & portal tersuai",
                detail: "Sediakan satu tempat untuk pelanggan dan kakitangan menghantar permintaan, menjejak kemajuan dan mencari rekod.",
                example: "Portal pelanggan · Ruang kerja dalaman",
            },
            bookings: {
                title: "Sistem tempahan & penjadualan",
                detail: "Urus ketersediaan, senarai menunggu dan tugasan kakitangan dalam satu jadual.",
                example: "Janji temu salun · Pendaftaran kelas",
            },
            automation: {
                title: "Automasi aliran kerja",
                detail: "Selaraskan serahan tugas harian dengan peringatan, kelulusan dan aturan untuk merujuk isu kepada penyelia.",
                example: "Permintaan stok · Serahan syif",
            },
            ai: {
                title: "Pembantu AI",
                detail: "Bantu pasukan menyusun pertanyaan dan mendraf jawapan berdasarkan bahan rujukan sendiri, dengan kelulusan kakitangan sebelum dihantar.",
                example: "Pengelasan pertanyaan · Carian maklumat dalaman",
            },
            integrations: {
                title: "Integrasi sistem",
                detail: "Pindahkan rekod dan kemas kini status antara aplikasi yang sedia digunakan oleh pasukan anda.",
                example: "Import pesanan · Kemas kini status",
            },
            reporting: {
                title: "Papan pemuka & pelaporan",
                detail: "Lihat kerja yang belum selesai, tertunggak atau siap dan eksport rekod yang diperlukan.",
                example: "Laporan servis · Papan pemuka operasi",
            },
        },
    },
    "zh-Hans": {
        navigation: "查看服务",
        heading: "Lynclave 可以为您开发什么",
        description: "从团队每天处理的工作出发，选择适合的服务。",
        items: {
            portals: {
                title: "定制网页应用与门户",
                detail: "让客户和员工在同一个平台提交请求、追踪进度并查找记录。",
                example: "客户门户 · 内部工作台",
            },
            bookings: {
                title: "预约与排班系统",
                detail: "在同一个日程中管理可用时段、候补名单和人员安排。",
                example: "美容预约 · 课程报名",
            },
            automation: {
                title: "工作流程自动化",
                detail: "用提醒、审批和问题升级规则衔接日常交接。",
                example: "补货申请 · 班次交接",
            },
            ai: {
                title: "AI 助手",
                detail: "利用团队自己的参考资料对咨询进行分类并起草回复，由员工审核后再发送。",
                example: "咨询分类 · 内部知识检索",
            },
            integrations: {
                title: "系统集成",
                detail: "在团队现有工具之间同步记录和状态更新。",
                example: "订单导入 · 状态更新",
            },
            reporting: {
                title: "仪表板与报表",
                detail: "查看待办、逾期和已完成的工作，并导出所需记录。",
                example: "服务报告 · 运营仪表板",
            },
        },
    },
};
