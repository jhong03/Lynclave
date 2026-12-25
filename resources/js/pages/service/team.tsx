import { Head, Link, router, useForm } from "@inertiajs/react";
import { FieldErrors, PublicFrame } from "@/service/chrome";
import { useWords } from "@/service/i18n";

type Member = {
    id: number;
    name: string;
    email: string;
    role: string;
    active: boolean;
};

export default function Team({
    workspace,
    members,
    invite,
}: {
    workspace: string;
    members: Member[];
    invite?: string;
}) {
    const { t } = useWords();
    const form = useForm({ email: "", role: "technician" });

    return (
        <PublicFrame>
            <Head title={t("workspace_team")} />
            <main className="svc-standalone">
                <Link className="svc-button" href="/work">
                    {t("back")}
                </Link>
                <h1>{t("workspace_team")}</h1>
                <p>{workspace}</p>
                <form
                    className="svc-fields"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post("/work/team/invite", {
                            onSuccess: () => form.reset("email"),
                        });
                    }}
                >
                    <label>
                        {t("email")}
                        <input
                            type="email"
                            value={form.data.email}
                            onChange={(event) =>
                                form.setData("email", event.target.value)
                            }
                            required
                        />
                    </label>
                    <label>
                        {t("role")}
                        <select
                            value={form.data.role}
                            onChange={(event) =>
                                form.setData("role", event.target.value)
                            }
                        >
                            {["administrator", "technician", "viewer"].map(
                                (role) => (
                                    <option key={role} value={role}>
                                        {t(role)}
                                    </option>
                                ),
                            )}
                        </select>
                    </label>
                    <FieldErrors errors={form.errors} />
                    <button
                        className="svc-button primary"
                        disabled={form.processing}
                    >
                        {t("invite_create")}
                    </button>
                </form>
                {invite && (
                    <label className="svc-fields">
                        {t("invite_share")}
                        <input
                            readOnly
                            value={invite}
                            onFocus={(event) => event.target.select()}
                        />
                    </label>
                )}
                <ul className="svc-relations">
                    {members.map((member) => (
                        <li key={member.id}>
                            <span>
                                {member.name} · {member.email} ·{" "}
                                {t(member.role)}
                            </span>
                            {member.active && member.role !== "owner" && (
                                <button
                                    className="svc-button"
                                    onClick={() => {
                                        if (window.confirm(t("revoke_confirm")))
                                            router.delete(
                                                "/work/team/" + member.id,
                                            );
                                    }}
                                >
                                    {t("revoke")}
                                </button>
                            )}
                            {!member.active && <span>{t("revoked")}</span>}
                        </li>
                    ))}
                </ul>
            </main>
        </PublicFrame>
    );
}
