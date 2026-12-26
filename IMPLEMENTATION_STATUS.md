# Lynclave Service implementation status

## Execution plan

1. Audit the workspace and bootstrap the runtime, framework, and local PostgreSQL.
2. Establish Core workspaces, verified standard accounts, tenant authorization, and relational constraints.
3. Implement Service customer, site, equipment, job, checklist, maintenance, and reporting workflows.
4. Connect the responsive Inertia application, including localization, theme controls, and mobile technician actions.
5. Implement isolated public-demo provisioning, personas, quotas, reset, expiration, and scheduled cleanup. Exercise the same Service workflows in the demo.
6. Verify PostgreSQL, authorization, browser workflows, responsive layouts, and dependencies. Document release gates and operational procedures.

## Phase 00 audit

The workspace was empty and had no Git metadata, branches, environment file, or existing application dependencies. Git, Node 24.12.0, and npm 11.21.1 were available. PHP, Composer, and PostgreSQL were missing from PATH. WSL was unavailable. Portable PHP 8.4.28 succeeded. Direct sandbox network requests failed, so official dependencies were downloaded through narrowly scoped approved requests.

The official Laravel React starter at archive revision `528c23b` supplies Inertia, React, Tailwind, first-party Fortify, and the initial test suite. Laravel 13 supports PHP 8.4 and offers security fixes through March 17, 2028, with bug fixes through Q3 2027. Laravel 12 security support ends February 24, 2027. See [Laravel's support policy](https://laravel.com/php/docs/13.x/releases).

No hosted resources or employer infrastructure are needed for the local build. Public deployment and use of the provisional brand require explicit approval.

## Local implementation

- The selected Angular Lynx appears in the service header and browser icon. The public landing page gives it a 2.6-second blue-flame introduction on page load and refresh. The intro skips animation for reduced-motion visitors.
- The public homepage shows a scroll-controlled work order, seven industry categories including Orrery and OmniScale as free educational projects with English, Bahasa Malaysia and Simplified Chinese subtitles, and the services and tools lineup. Number Meadow is a mathematics-only preview in development. Dashboard Engine has a Lynclave-branded Consumer edition trailer with three caption tracks. The Business edition and five other tools are planned. Desktop runtime validation and direct distribution are still pending. New database-backed guided sessions require an explicitly enabled guided entry point.

- Core uses Fortify authentication for standard deployments. Verified accounts can create or switch workspaces. Owners can issue email-bound, single-use invitation codes and revoke non-owner memberships. Invitations are shared manually.
- Service includes customer, site and equipment management, archival, search and pagination, revocable equipment QR codes, work order scheduling and assignment, assigned technician execution, checklist snapshots, status history, a schedule agenda, and dashboard totals. Site-based work orders can omit equipment. Maintenance supports dated plans, idempotent conversion to repeat work orders, and manual communication logs and previews.
- Demo mode includes visitor-specific seeded workspaces, real persona permissions, temporary data notices, localized navigation and workflows, absolute and idle expiry, bounded quotas, atomic replacement on reset, and scheduled cleanup. Demo evidence consists of approved sample records. The demo accepts no visitor image files.
- Chromium renders versioned, queued reports with embedded platform fonts. Laravel authorizes downloads against both the report and its parent work order. A two-megabyte PDF cap bounds individual artifacts. The current implementation stores PDF bytes in PostgreSQL, so workspace cleanup can remove them transactionally.

## Verification

- Environment used PHP 8.4.28, PostgreSQL 17.12, Node.js 24.12.0, Laravel 13.46.0, and Vite 8.4.2. The framework and frontend versions are pinned in `composer.lock` and `package-lock.json`. See `composer licenses --locked` and package license files for resolved dependency licenses. The self-hosted Inter and Space Grotesk fonts use the SIL Open Font License.
- Applied fresh schema migrations locally and passed 50 PHPUnit tests with 262 assertions against PostgreSQL. Tested standard account and workspace behavior, invitation expiry and role checks, demo isolation, stale tabs, job completion, report queue limits, repeat conversion, absolute and idle expiry, and cleanup.
- Passed TypeScript checking, Vite's production build, Larastan at level 7, Pint, and Prettier. Composer and production npm audit reported no advisories during this run. Vite reported an initial JavaScript chunk of roughly 571 kB minified and 178 kB gzip.
- Three Playwright scenarios passed. They covered independent visitors and reset, 320 px navigation with Malay and Chinese text and dark mode, and technician completion of an equipment-free work order through a Simplified Chinese PDF download. Poppler confirmed an A4 report, embedded Chinese fonts and matching extracted text. The rendered page and desktop dashboard were visually inspected.
- The showcase update passed 51 PostgreSQL tests with 284 assertions. The public Playwright scenario verified 320 px navigation, switching subtitles, and an appointment that stayed booked after advancing the browser clock three hours, with no guided-workspace requests. Browser inspection also confirmed the 2.6-second brand intro and visible blue flame.

## Local performance sample

Five sequential localhost samples used Edge and the Windows PHP development server with PostgreSQL 17. Provisioning, persona changes and resets include browser interaction, redirects, and rendering. Dashboard and customer timings measure the authenticated HTTP round trip. These samples do not establish production capacity or server-only percentiles.

| Operation | Observed p95 |
|---|---:|
| Provisioning to dashboard | 1,490 ms |
| Dashboard HTTP | 421 ms |
| Customer list HTTP | 455 ms |
| Persona switch to updated navigation | 848 ms |
| Reset to updated navigation | 1,376 ms |

Reproduce with `node scripts/measure-demo.mjs` against a local demo instance.

## Remaining acceptance work

- Add configurable, versioned checklist templates and richer equipment attribute schemas. Expand calendar views, technician scheduling conflict checks, report details, settings, financial and operational analytics where required, and retention handling for standard deployments.
- Implement private S3-compatible attachments and authorized photo retrieval for standard accounts. Add approved synthetic photographs and image evidence rendering if required for the demo release. Define storage reconciliation and race tests before enabling visitor uploads.
- Extend native-language coverage to framework authentication, account settings, and validation resources. Complete tablet and landscape review, native-language review, accessibility audits, and the remaining end-to-end and failure-injection scenarios.
- Measure concurrent quota enforcement and resource consumption under a controlled multi-worker load. Add deployment-grade observability, provider cost estimates, monitoring, and queue cleanup and recovery verification.
- Complete hosted-environment isolation and the public deployment release gate in the directive. Public hosting and use of the provisional brand still require explicit approval.

Phase 11 public site improvements add a dedicated Free Education page, a prominent Start a Project action, approved business contact channels, a trilingual scope questionnaire, draft handoff to email/WhatsApp, service availability labels and the approved FAQ. Monthly maintenance coverage and commercial terms remain subject to proposal agreement.
