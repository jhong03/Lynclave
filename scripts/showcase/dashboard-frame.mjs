const escapeHtml = (value) =>
    String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");

function control(field, index) {
    const label = escapeHtml(field.label);
    if (field.type === "text") {
        return `<label class="field">${label}<input type="text" required /></label>`;
    }
    if (field.type === "checkbox") {
        return `<label class="option"><input type="checkbox" required />${label}</label>`;
    }
    const options = field.options.map(
        (option) =>
            `<label class="option"><input type="radio" name="option-${index}" required />${escapeHtml(option)}</label>`,
    );
    return `<fieldset><legend>${label}</legend>${options.join("")}</fieldset>`;
}

export function dashboardFrame(dashboard, workflow, index) {
    const {
        app,
        workspace,
        accent,
        nav,
        heading,
        description,
        metrics,
        table,
        scenes,
    } = dashboard;
    const saved = scenes[index - 1];
    const task = workflow.tasks[index];
    const values = metrics.map(([value]) => value);
    for (const { metric, value } of scenes.slice(0, index))
        values[metric] = value;
    const rows =
        saved?.rows ??
        scenes[0].rows.map((row, i) => workflow.initial[i] ?? row);
    const active = saved?.active ?? scenes[0].active;
    const title = saved?.title ?? rows[active][0];
    const detail = saved?.detail ?? workflow.summary;

    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
    * { box-sizing: border-box; }
    body { margin:0; font: 17px "Segoe UI",sans-serif; color:#122738; background:#f0f4f8; --ink:color-mix(in srgb,var(--accent) 56%,#0b2033); }
    header, .identity, .nav, .workspace, .row, .option { display:flex; align-items:center; }
    header { height:63px; background:#142639; color:white; padding:0 24px; gap:32px; }
    .identity { gap:11px; font-size:20px; font-weight:700; }
    .logo { display:grid; place-items:center; background:var(--ink); width:33px; height:33px; border:1px solid #ffffff55; border-radius:8px; }
    .nav { gap:20px; font-size:15px; color:#b6c9d9; }
    .nav span { line-height:60px; border-bottom:3px solid transparent; }
    .nav span:first-child { color:white; border-color:var(--accent); }
    .workspace { margin-left:auto; gap:14px; color:#d9e5ed; font-weight:600; font-size:15px; }
    .sample { background:#ffffff17; border-radius:18px; padding:4px 10px; font-size:13px; }
    main { padding:18px 24px; }
    h1,h2,h3,p,fieldset,legend { margin:0; padding:0; }
    h1 { font-size:32px; letter-spacing:-1px; line-height:1.2; }
    .description { color:#526778; margin:3px 0 14px; }
    .metrics { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-bottom:14px; }
    .metric,section { background:white; border:1px solid #d4dfe8; border-radius:10px; }
    .metric { padding:10px 15px; display:flex; align-items:center; gap:12px; font-size:16px; color:#41586b; font-weight:600; }
    .metric strong { font-size:26px; color:var(--ink); line-height:1.2; }
    .panels { display:grid; grid-template-columns:1.16fr 1fr; gap:14px; }
    section { height:324px; overflow:hidden; }
    h2 { font-size:20px; padding:15px 18px; line-height:1.2; }
    .row { padding:0 16px; height:66px; gap:8px; border-top:1px solid #e1e8ef; }
    .row.active { background:color-mix(in srgb,var(--accent) 9%,white); box-shadow:inset 3px 0 var(--accent); }
    .row strong,.row small { display:block; }
    .row small { margin-top:2px; color:#4c6174; font-size:15px; }
    .status { margin-left:auto; border-radius:20px; padding:4px 10px; font-weight:650; font-size:14px; }
    .blue { background:#e1edff; color:#184c99; }
    .green { background:#d7f4e6; color:#126242; }
    .amber { background:#ffedc7; color:#794408; }
    .neutral { background:#e8edf3; color:#405364; }
    .summary,form { position:relative; padding:19px 20px; height:100%; }
    .eyebrow { font-size:15px; color:var(--ink); font-weight:650; }
    h3 { font-size:23px; line-height:1.18; letter-spacing:-.35px; }
    .summary h3 { margin:14px 0 9px; }
    .summary p { color:#42596b; line-height:1.44; }
    button { border:none; background:var(--ink); color:white; padding:11px 18px; border-radius:7px; font:600 17px "Segoe UI",sans-serif; cursor:pointer; }
    button:hover { filter:brightness(1.15); }
    button:active { transform:translateY(1px); }
    .summary button { position:absolute; bottom:22px; left:20px; }
    form button { position:absolute; bottom:16px; right:20px; }
    .context { font-size:16px; color:#506779; margin:4px 0 14px; }
    .field,legend { display:block; font-weight:600; font-size:15px; }
    .field { margin-bottom:11px; }
    input[type=text] { display:block; width:100%; padding:7px 10px; font:17px "Segoe UI",sans-serif; border:1px solid #b5c7d5; border-radius:6px; margin-top:4px; }
    input[type=text]:focus { outline:2px solid var(--ink); outline-offset:-1px; }
    fieldset { border:0; margin-bottom:8px; }
    .option { gap:9px; font-size:16px; min-height:32px; cursor:pointer; }
    .option:has(:checked) { color:var(--ink); font-weight:600; }
    input:is([type=checkbox],[type=radio]) { width:19px; height:19px; accent-color:var(--ink); margin:0; }
    .done { position:absolute; bottom:22px; left:20px; right:20px; background:#e0f5eb; color:#16563d; font-weight:600; padding:12px; border-radius:7px; }
</style>
</head>
<body style="--accent:${escapeHtml(accent)}">
    <header>
        <div class="identity"><span class="logo">L</span>${escapeHtml(app)}</div>
        <div class="nav">${nav.map((label) => `<span>${escapeHtml(label)}</span>`).join("")}</div>
        <div class="workspace">${escapeHtml(workspace)}<span class="sample">Sample data</span></div>
    </header>
    <main>
        <h1>${escapeHtml(heading)}</h1>
        <p class="description">${escapeHtml(description)}</p>
        <div class="metrics">${metrics.map(([, label], i) => `<div class="metric"><strong>${escapeHtml(values[i])}</strong>${escapeHtml(label)}</div>`).join("")}</div>
        <div class="panels">
            <section>
                <h2>${escapeHtml(table)}</h2>
                ${rows.map(([name, context, status, color], i) => `<div class="row${i === active ? " active" : ""}"><div><strong>${escapeHtml(name)}</strong><small>${escapeHtml(context)}</small></div><span class="status ${escapeHtml(color)}">${escapeHtml(status)}</span></div>`).join("")}
            </section>
            <section>
                <div class="summary">
                    <span class="eyebrow">${escapeHtml(rows[active][1])}</span>
                    <h3>${escapeHtml(title)}</h3>
                    <p>${escapeHtml(detail)}</p>
                    ${
                        task
                            ? `<button onclick="this.parentElement.hidden=true; document.querySelector('form').hidden=false">${escapeHtml(task.open)}</button>`
                            : `<div class="done">✓ &nbsp; ${escapeHtml(rows[active][0])} · ${escapeHtml(rows[active][2])}</div>`
                    }
                </div>
                ${
                    task
                        ? `<form hidden onsubmit="event.preventDefault(); this.dataset.saved='true'">
                     <h3>${escapeHtml(task.open)}</h3>
                     <p class="context">${escapeHtml(task.context)}</p>
                     ${task.fields.map(control).join("")}
                     <button>${escapeHtml(task.save)}</button>
                 </form>`
                        : ""
                }
            </section>
        </div>
    </main>
</body>
</html>`;
}
