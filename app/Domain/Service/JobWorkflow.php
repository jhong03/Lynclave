<?php

namespace App\Domain\Service;

use App\Domain\Core\WorkspaceContext;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class JobWorkflow
{
    public const TRANSITIONS = [
        'draft' => ['scheduled', 'cancelled'],
        'scheduled' => ['assigned', 'cancelled'],
        'assigned' => ['scheduled', 'in_progress', 'cancelled'],
        'in_progress' => ['on_hold', 'completed', 'cancelled'],
        'on_hold' => ['in_progress', 'cancelled'],
        'completed' => [],
        'cancelled' => [],
    ];

    /** @return array<string, string> */
    public static function checklist(string $service): array
    {
        return ['inspect' => 'inspect', 'perform' => match ($service) {
            'HVAC' => 'hvac_checks',
            'Electrical' => 'electrical_checks',
            'Cleaning' => 'cleaning_checks',
            default => 'perform',
        }, 'verify' => 'verify'];
    }

    /** @return array<string, string> */
    public static function readChecklist(\stdClass $job): array
    {
        $items = json_decode($job->checklist, true, flags: JSON_THROW_ON_ERROR);
        $ordered = array_intersect_key(self::checklist($job->service), $items);

        return array_replace($ordered, $items);
    }

    /** @param array<string, mixed> $data */
    public function save(WorkspaceContext $workspace, array $data, ?\stdClass $job = null): string
    {
        $workspace->assertManager();
        $site = $workspace->find('sites', $data['site_id']);
        $customer = $workspace->find('customers', $site->customer_id);
        abort_if($site->archived_at || $customer->archived_at, 409, __('service.archived_reference'));
        if ($job) {
            abort_unless(in_array($job->status, ['draft', 'scheduled', 'assigned'], true), 409);
        } else {
            $workspace->quota('jobs');
        }

        $equipment = $data['equipment'] ?? [];
        $technicians = $data['technicians'] ?? [];
        $this->validateEquipment($workspace, $site->id, $equipment);
        if ($workspace->records('technicians')->whereNull('archived_at')->whereIn('id', $technicians)->count() !== count($technicians)) {
            throw ValidationException::withMessages(['technicians' => __('service.invalid_technicians')]);
        }

        $scheduled = isset($data['scheduled_at']) ? Carbon::parse($data['scheduled_at'], $workspace->timezone)->utc() : null;
        $until = isset($data['scheduled_until']) ? Carbon::parse($data['scheduled_until'], $workspace->timezone)->utc() : null;
        if (($until && ! $scheduled) || ($until && $until->lte($scheduled)) || ($technicians && ! $scheduled)) {
            throw ValidationException::withMessages(['scheduled_at' => __('service.invalid_schedule')]);
        }

        $status = ! $scheduled ? 'draft' : ($technicians ? 'assigned' : 'scheduled');
        if ($job && $status === 'draft' && $job->status !== 'draft') {
            throw ValidationException::withMessages(['scheduled_at' => __('service.invalid_schedule')]);
        }

        $values = [
            'site_id' => $site->id, 'customer_id' => $site->customer_id, 'title' => $data['title'],
            'service' => $data['service'], 'priority' => $data['priority'], 'status' => $status,
            'description' => $data['description'] ?? null, 'scheduled_at' => $scheduled, 'scheduled_until' => $until,
            'checklist' => $job && $job->service === $data['service'] ? $job->checklist : json_encode(self::checklist($data['service']), JSON_THROW_ON_ERROR),
        ];
        if ($job) {
            $workspace->records('job_equipment')->where('job_id', $job->id)->delete();
            $workspace->records('job_assignments')->where('job_id', $job->id)->delete();
            $workspace->records('jobs')->where('id', $job->id)->update($values + ['updated_at' => now()]);
            $id = $job->id;
        } else {
            $id = $workspace->insert('jobs', $values + ['number' => 'WO-'.strtoupper(bin2hex(random_bytes(7))), 'answers' => '[]']);
        }

        foreach ($equipment as $equipmentId) {
            DB::table('job_equipment')->insert(['workspace_id' => $workspace->id, 'site_id' => $site->id, 'job_id' => $id, 'equipment_id' => $equipmentId]);
        }
        foreach ($technicians as $technicianId) {
            DB::table('job_assignments')->insert(['workspace_id' => $workspace->id, 'job_id' => $id, 'technician_id' => $technicianId]);
        }

        if ($job?->status !== $status) {
            if ((! $job || $job->status === 'draft') && $status === 'assigned') {
                $this->event($workspace, $id, 'scheduled');
            }
            $this->event($workspace, $id, $status);
        }
        $workspace->audit($job ? 'job.updated' : 'job.created', $id);

        return $id;
    }

    /** @param array<string, mixed> $data */
    public function execute(WorkspaceContext $workspace, \stdClass $job, array $data): void
    {
        abort_unless(in_array($workspace->role, ['owner', 'administrator', 'technician'], true), 403);
        $status = $data['status'] ?? $job->status;
        if ($workspace->role === 'technician') {
            abort_unless(in_array($status, ['in_progress', 'on_hold', 'completed'], true), 403);
        }

        abort_unless($status !== $job->status && in_array($status, self::TRANSITIONS[$job->status], true)
            || $status === $job->status && in_array($status, ['in_progress', 'on_hold'], true), 409, __('service.invalid_transition'));
        $checklist = self::readChecklist($job);
        $answers = $data['answers'] ?? json_decode($job->answers, true, flags: JSON_THROW_ON_ERROR);
        abort_if(array_diff($answers, array_keys($checklist)) !== [], 422);
        $evidence = $data['evidence'] ?? null;

        if ($evidence && ! $workspace->records('job_evidence')->where('job_id', $job->id)->where('sample', $evidence)->exists()) {
            abort_unless($workspace->demo && in_array($status, ['in_progress', 'on_hold', 'completed'], true), 403);
            $workspace->quota('evidence', $workspace->records('job_evidence')->where('job_id', $job->id));
            $workspace->insert('job_evidence', ['job_id' => $job->id, 'sample' => $evidence]);
        }

        if ($status === 'completed') {
            if (array_diff(array_keys($checklist), $answers) || empty($data['notes'])) {
                throw ValidationException::withMessages(['notes' => __('service.completion_requirements')]);
            }
        }

        $workspace->records('jobs')->where('id', $job->id)->update([
            'status' => $status, 'answers' => json_encode($answers, JSON_THROW_ON_ERROR),
            'completion_notes' => $data['notes'] ?? $job->completion_notes,
            'started_at' => $job->started_at ?? ($status === 'in_progress' ? now() : null),
            'completed_at' => $status === 'completed' ? now() : null,
            'updated_at' => now(),
        ]);

        if ($status !== $job->status) {
            $this->event($workspace, $job->id, $status, $data['reason'] ?? null);
        }
    }

    /** @param list<string> $ids */
    public function validateEquipment(WorkspaceContext $workspace, string $site, array $ids): void
    {
        if ($workspace->records('equipment')->where('site_id', $site)->whereNull('archived_at')->whereIn('id', $ids)->count() !== count($ids)) {
            throw ValidationException::withMessages(['equipment' => __('service.invalid_equipment')]);
        }
    }

    private function event(WorkspaceContext $workspace, string $id, string $status, ?string $reason = null): void
    {
        $workspace->insert('job_events', ['job_id' => $id, 'actor' => $workspace->actor, 'status' => $status, 'reason' => $reason]);
    }
}
