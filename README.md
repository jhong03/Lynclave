# Lynclave Service

Lynclave Service is a field-service workspace for customers, service sites, equipment, work orders, and recurring maintenance. See the [implementation tracker](IMPLEMENTATION_STATUS.md) for verified features and remaining release work.

## Local setup

Use PHP 8.4 with `pdo_pgsql`, `mbstring`, `intl`, and `openssl`, Composer 2, Node.js 24, npm, and PostgreSQL 17. Create a dedicated development database and an account that can migrate it.

```bash
composer install
npm ci
cp .env.example .env
php artisan key:generate
```

Edit the PostgreSQL settings and set `APP_URL=http://127.0.0.1:8784` in `.env`. Run `php artisan migrate` once after configuring the database. On Windows PowerShell, use `Copy-Item .env.example .env` in place of `cp` if needed.

Run `npm run dev` and open the URL printed in the terminal. This starts Laravel, Vite with live reload, the PDF queue worker, and the cleanup scheduler. Keep the terminal open. To stop the services, press Ctrl+C or type `q` and press Enter.

On Windows, the launcher uses the portable PHP in `.local/php` when available. It also starts the initialized portable PostgreSQL cluster in `.local/db` when the application is configured for `127.0.0.1:55432`. PostgreSQL stays running for the next launch. With other database settings, start your configured database before running the launcher.

If the workspace already has a running Laravel server at `APP_URL`, the launcher attaches Vite to that server. Workers for that server remain managed by its original launcher. `npm run dev:vite` starts just Vite.

Use `SERVICE_MODE=standard` for standard account registration, email verification, and workspace creation. The local mailer writes verification messages to the application log. Configure actual delivery only for an authorized standard deployment.

The [Lynclave brand and business strategy](docs/LYNCLAVE_MASTER_STRATEGY.md) guides the trilingual public homepage and the dedicated `/services`, `/products` and `/contact` pages. Visitors do not need an account or a timed workspace.

The contact page prepares a project brief locally. It does not save, submit or book anything. Set `LYNCLAVE_PUBLIC_EMAIL`, `LYNCLAVE_PUBLIC_WHATSAPP` (international digits) and `LYNCLAVE_PUBLIC_MEETING_URL` (HTTPS) only for approved public business channels. Each channel is optional. Keep personal accounts out of this configuration.

For an isolated guided instance, set `SERVICE_MODE=demo`, `LYNCLAVE_DEMO_ENABLED=true`, and `LYNCLAVE_GUIDED_DEMO_ENABLED=true`, then open `/demo/guided`. Restrict the guided instance to its intended audience. Set `SERVICE_PDF_BROWSER` to an absolute Chromium-compatible executable path and make CJK fonts available to the queue worker. Schedule `php artisan schedule:run` every minute in a managed deployment.

## Verification

```bash
php artisan test
npm run types:check
npm run build
npm run test:e2e
```

Use an empty, dedicated database for PostgreSQL integration tests. The test suite applies and refreshes its schema. Set `DB_CONNECTION=pgsql`, `DB_DATABASE=lynclave_test`, and the matching host, port and login in the test process. Browser tests expect Microsoft Edge. Run `npm run test:e2e -- company.spec.ts showcase.spec.ts` on the public homepage. The full browser suite also needs a running, enabled guided instance with fresh capacity. Set `DEMO_TEST_URL` or `PLAYWRIGHT_CHANNEL` as needed.

Run `node scripts/measure-demo.mjs` for sequential local latency samples.

See the [demo guide](docs/DEMO_GUIDE.md), [architecture](docs/DEMO_ARCHITECTURE.md), [security notes](docs/DEMO_SECURITY.md), and [operations guide](docs/DEMO_OPERATIONS.md).
