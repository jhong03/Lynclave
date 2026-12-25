# Demo architecture

The Laravel modular monolith shares the same Service domain between standard and demo deployments. The application mode controls the route boundary. Demo authorization resolves a random Laravel session secret against its server-side hash. Standard authorization resolves a verified account against current workspace membership. All Service controllers receive the resulting context from middleware.

A transactional singleton row serializes provisioning and guards the deployment's concurrent workspace capacity. Workspace rows serialize tenant writes and coordinate expiry, cleanup, report publication, and reset. Reset provisions a replacement, moves the demo session to its new workspace ID, and deletes the previous workspace within the same database transaction. The demo form version changes on reset or role switch, while replacement workspace IDs fence report workers from the new generation. Absolute and inactivity deadlines are checked before tenant requests.

Tenant UUIDs and composite foreign keys scope customer/site, site/equipment, and assignment relationships. Work orders use cryptographically random display numbers. Status and checklist state are recorded separately from generic catalogue changes. Recurrence conversion is unique per plan and due date.

```mermaid
erDiagram
    WORKSPACES ||--o{ WORKSPACE_MEMBERS : authorizes
    WORKSPACES ||--o| DEMO_SESSIONS : binds
    WORKSPACES ||--o{ CUSTOMERS : owns
    CUSTOMERS ||--o{ SITES : has
    SITES ||--o{ EQUIPMENT : holds
    SITES ||--o{ JOBS : hosts
    JOBS ||--o{ JOB_EQUIPMENT : links
    EQUIPMENT ||--o{ JOB_EQUIPMENT : appears_in
    JOBS ||--o{ JOB_ASSIGNMENTS : receives
    TECHNICIANS ||--o{ JOB_ASSIGNMENTS : performs
    JOBS ||--o{ JOB_EVENTS : records
    JOBS ||--o{ JOB_EVIDENCE : includes
    JOBS ||--o{ REPORTS : produces
    SITES ||--o{ MAINTENANCE : schedules
    MAINTENANCE ||--o{ MAINTENANCE_OCCURRENCES : generates
    JOBS ||--o| MAINTENANCE_OCCURRENCES : fulfills
```

The v1 dataset contains 30 fictional customers, 45 sites, 80 assets, 124 jobs, 17 plans, and five technicians. It uses relative operational dates and reserved example addresses for email. HVAC, electrical, cleaning, plumbing, IT, and inspection use the same workflow. Checklist snapshots and sample evidence references use text records. PDF jobs render an escaped, print-styled HTML snapshot with Chromium outside the main transaction. Bounded PDF bytes are stored with the report and removed by demo workspace cleanup.
