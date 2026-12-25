# Demo operations

Keep demo hosting, database credentials, application key, queue and browser workers separate from standard deployment. Run production HTTPS with debug disabled and configure secret rotation, service limits and monitoring before release.

| Setting | Default |
|---|---|
| `SERVICE_MODE` | `standard` |
| `LYNCLAVE_DEMO_ENABLED` | false |
| `LYNCLAVE_GUIDED_DEMO_ENABLED` | false |
| `LYNCLAVE_DEMO_PROVISIONING_ENABLED` | true |
| `LYNCLAVE_DEMO_RESET_ENABLED` | true |
| `LYNCLAVE_DEMO_PDF_ENABLED` | true |
| `LYNCLAVE_DEMO_LIFETIME_MINUTES` | 120 |
| `LYNCLAVE_DEMO_IDLE_TIMEOUT_MINUTES` | 30 |
| `LYNCLAVE_DEMO_MAX_CONCURRENT_WORKSPACES` | 20 |
| `LYNCLAVE_DEMO_MAX_RESETS` | 3 |
| `LYNCLAVE_DEMO_MAX_REPORTS` | 20 |
| `SERVICE_PDF_BROWSER` | Absolute browser path supplied by operator |

The scheduler processes up to 25 expired workspaces every five minutes. Run `php artisan demo:cleanup` for a manual batch. Cleanup can be retried. Repeated capacity errors can indicate expired records awaiting cleanup. Inspect scheduler liveness and check for database errors. Report failures log the report ID, tenant ID, and exception type. Check the worker, browser path, operating system fonts and process permissions when a report fails.

Disable `LYNCLAVE_DEMO_PROVISIONING_ENABLED` to stop new workspaces, `LYNCLAVE_DEMO_PDF_ENABLED` to stop new reports, or `LYNCLAVE_DEMO_ENABLED` to suspend demo access. Refresh cached configuration and restart workers after changes.

Production cost depends on provider, traffic, concurrency, CPU, database storage, and network egress. The RM1,500 budget is a planning constraint. No provider was selected or purchased. Track workspace counts, retained database bytes and queue volume first. Use approved provider quotes and measured load before setting a public capacity or budget alert threshold. Public deployment requires explicit approval.
