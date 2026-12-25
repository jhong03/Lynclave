export type Option = { id: string; name: string };
export type Options = {
    customers: Option[];
    sites: (Option & { customer_id: string; address: string })[];
    equipment: (Option & { site_id: string })[];
    technicians: Option[];
};
export type Demo = {
    version: number;
    persona: string;
    expiresAt: string;
    idleUntil: string;
    personas: Record<string, string>;
    resetAllowed: boolean;
    pdfAllowed: boolean;
};
export type Row = Option & {
    number?: string;
    title?: string;
    status?: string;
    priority?: string;
    scheduled_at?: string;
    scheduled_until?: string;
    next_due?: string;
    completed_at?: string;
    category?: string;
    type?: string;
    address?: string;
    service?: string;
    archived_at?: string;
};
export type RecordDetail = Row & {
    site_id?: string;
    customer_id?: string;
    equipment_id?: string;
    qr_token?: string;
    site?: Option & { address: string };
    customer?: Option;
    assets?: Option[];
    team?: Option[];
    checklist?: Record<string, string>;
    answers?: string[];
    completion_notes?: string;
    evidence?: string[];
    reports?: { id: string; version: number; locale: string; status: string }[];
    history?: { status: string; created_at: string; reason?: string }[];
    contacts?: {
        id: string;
        due_on: string;
        channel: string;
        result: string;
        notes: string | null;
        simulated: boolean;
    }[];
    sites?: Option[];
    jobs?: Row[];
    [key: string]: unknown;
};
export type Pager = {
    data: Row[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};
export const statuses = [
    "draft",
    "scheduled",
    "assigned",
    "in_progress",
    "on_hold",
    "completed",
    "cancelled",
];
