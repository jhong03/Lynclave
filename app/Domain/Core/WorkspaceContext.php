<?php

namespace App\Domain\Core;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final readonly class WorkspaceContext
{
    public function __construct(
        public string $id,
        public string $name,
        public string $timezone,
        public string $role,
        public string $actor,
        public ?string $technicianId,
        public ?\stdClass $demo = null,
    ) {}

    public function records(string $table): Builder
    {
        return DB::table($table)->where("$table.workspace_id", $this->id);
    }

    public function find(string $table, string $id): \stdClass
    {
        abort_unless(Str::isUuid($id), 404);

        return $this->records($table)->where('id', $id)->first() ?? abort(404);
    }

    /** @param array<string, mixed> $values */
    public function insert(string $table, array $values): string
    {
        $id = (string) Str::uuid();
        DB::table($table)->insert($values + [
            'id' => $id, 'workspace_id' => $this->id, 'created_at' => now(), 'updated_at' => now(),
        ]);

        return $id;
    }

    public function assertManager(): void
    {
        abort_unless(in_array($this->role, ['owner', 'administrator'], true), 403);
    }

    public function jobQuery(): Builder
    {
        $jobs = $this->records('jobs');

        if ($this->role === 'technician') {
            $jobs->whereIn('id', $this->records('job_assignments')->where('technician_id', $this->technicianId)->select('job_id'));
        }

        return $jobs;
    }

    public function job(string $id): \stdClass
    {
        abort_unless(Str::isUuid($id), 404);

        return $this->jobQuery()->where('id', $id)->first() ?? abort(404);
    }

    public function quota(string $resource, ?Builder $query = null): void
    {
        if ($this->demo) {
            abort_if(($query ?? $this->records($resource))->count() >= config("service.demo.limits.$resource"), 429, __('service.quota'));
        }
    }

    public function audit(string $action, ?string $subject = null): void
    {
        $this->insert('audit_events', [
            'actor' => $this->actor, 'action' => $action, 'subject_id' => $subject,
        ]);
    }
}
