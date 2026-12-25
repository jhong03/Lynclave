# Demo security

| Persona | Catalogue | Work orders | Reports |
|---|---|---|---|
| Owner or dispatcher | Read, create, edit, archive | Schedule, assign, execute | Queue and download |
| Technician | Minimum context on assigned jobs | Execute assigned work orders | Queue and download for assigned completed jobs |
| Viewer | Read | Read | Download ready reports |

Demo deployment mode exposes the public landing page, preferences, the demo namespace and health check. It rejects standard account, password-reset, workspace and settings routes. Demo persona selection is limited to the fixed server-side persona list for the current workspace. Public demo forms use the framework's request forgery protection, and session credentials stay in HTTP-only cookies. On hosted HTTPS set `SESSION_SECURE_COOKIE=true`, use a distinct application key and session cookie, and isolate the database, queue and hosting account.

Demo workspaces contain sample evidence records. The current demo accepts these preapproved references through job forms. Report downloads authorize both the report record and its parent work order. Report HTML escapes data and uses a restrictive content policy with no external resources. A separate Chromium process profile is deleted after rendering. Use a nonprivileged worker and outbound network restrictions in a hosted deployment.

PHP feature tests exercise persistent provisioning, role boundaries, stale form rejection, tenant isolation, quota checks, expiry, cleanup, and standard route restrictions. Playwright tests exercise independent browser contexts, 320 px navigation, theme, and language changes. See the implementation tracker for test results and gaps.
