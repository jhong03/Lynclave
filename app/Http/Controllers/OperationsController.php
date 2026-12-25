<?php

namespace App\Http\Controllers;

use App\Domain\Core\ResolveWorkspace;
use App\Domain\Core\WorkspaceContext;
use App\Domain\Demo\DemoSession;
use App\Domain\Service\JobWorkflow;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

final class OperationsController
{
    public function show(Request $request, string $section = 'dashboard'): Response
    {
        $workspace = ResolveWorkspace::from($request);
        $technician = $workspace->role === 'technician';
        $manager = in_array($workspace->role, ['owner', 'administrator'], true);
        $sections = $technician ? ['dashboard', 'jobs'] : ['dashboard', 'jobs', 'customers', 'sites', 'equipment', 'maintenance', 'calendar'];
        abort_unless(in_array($section, $sections, true), 404);
        $base = $workspace->demo ? '/demo/work' : '/work';
        $query = $request->validate(['q' => 'nullable|string|max:100', 'record' => 'nullable|uuid',
            'status' => 'nullable|string|max:24', 'sort' => 'nullable|in:asc,desc']);
        $record = null;
        $listing = null;
        $metrics = [];
        $today = now($workspace->timezone)->startOfDay();

        if ($section === 'dashboard') {
            $jobs = $workspace->jobQuery();
            $metrics['today'] = (clone $jobs)->whereBetween('scheduled_at', [$today->copy()->utc(), $today->copy()->endOfDay()->utc()])->count();
            $metrics['open_jobs'] = (clone $jobs)->whereNotIn('status', ['completed', 'cancelled'])->count();
            $metrics['completed'] = (clone $jobs)->where('status', 'completed')->count();
            if (! $technician) {
                $metrics['overdue'] = $workspace->records('maintenance')->whereNull('archived_at')->where('next_due', '<', $today->toDateString())->count();
            }
            $listing = $jobs->whereNotIn('status', ['completed', 'cancelled', 'draft'])
                ->orderBy('scheduled_at')->limit(7)->get(['id', 'title', 'number', 'status', 'scheduled_at', 'priority']);
        } elseif ($section === 'calendar') {
            $listing = $workspace->jobQuery()->whereNotNull('scheduled_at')
                ->where('scheduled_at', '>=', $today->copy()->subDays(7)->utc())
                ->where('scheduled_at', '<', $today->copy()->addDays(32)->utc())
                ->orderBy('scheduled_at')->paginate(40)->withQueryString();
        } else {
            $jobSection = $section === 'jobs';
            $data = $jobSection ? $workspace->jobQuery() : $workspace->records($section)->whereNull('archived_at');
            $column = in_array($section, ['jobs', 'maintenance'], true) ? 'title' : 'name';
            if (! empty($query['q'])) {
                $needle = '%'.mb_strtolower($query['q']).'%';
                $data->where(function ($builder) use ($column, $needle, $jobSection) {
                    $builder->whereRaw("LOWER($column) LIKE ?", [$needle]);
                    if ($jobSection) {
                        $builder->orWhereRaw('LOWER(number) LIKE ?', [$needle]);
                    }
                });
            }
            if ($jobSection && ! empty($query['status'])) {
                $data->where('status', $query['status']);
            }
            $listing = $data->orderBy($section === 'maintenance' ? 'next_due' : 'created_at', $query['sort'] ?? ($section === 'maintenance' ? 'asc' : 'desc'))
                ->orderBy('id')->paginate(15)->withQueryString();

            if (! empty($query['record'])) {
                $record = $jobSection ? $workspace->job($query['record']) : $workspace->find($section, $query['record']);
                $record = $this->details($workspace, $section, $record);
            }
        }

        return Inertia::render('service/operations', [
            'workspace' => $workspace->name, 'timezone' => $workspace->timezone, 'role' => $workspace->role,
            'base' => $base, 'section' => $section, 'sections' => $sections, 'listing' => $listing,
            'record' => $record, 'query' => $query, 'metrics' => $metrics,
            'today' => $today->toDateString(), 'manager' => $manager,
            'options' => $manager && in_array($section, ['customers', 'sites', 'equipment', 'jobs', 'maintenance'], true) ? [
                'customers' => $workspace->records('customers')->whereNull('archived_at')->orderBy('name')->get(['id', 'name']),
                'sites' => $workspace->records('sites')->whereNull('archived_at')->orderBy('name')->get(['id', 'customer_id', 'name', 'address']),
                'equipment' => $workspace->records('equipment')->whereNull('archived_at')->orderBy('name')->get(['id', 'site_id', 'name']),
                'technicians' => $workspace->records('technicians')->whereNull('archived_at')->orderBy('name')->get(['id', 'name']),
            ] : null,
            'demo' => $workspace->demo ? [
                'version' => (int) $workspace->demo->version, 'persona' => $workspace->demo->persona,
                'expiresAt' => Carbon::parse($workspace->demo->expires_at)->toIso8601String(),
                'idleUntil' => Carbon::parse($workspace->demo->idle_until)->toIso8601String(),
                'personas' => DemoSession::PERSONAS,
                'resetAllowed' => config('service.demo.reset') && $workspace->demo->resets < config('service.demo.resets'),
                'pdfAllowed' => config('service.demo.pdf'),
            ] : null,
        ]);
    }

    private function details(WorkspaceContext $workspace, string $section, \stdClass $record): \stdClass
    {
        if ($section === 'jobs') {
            $record->checklist = JobWorkflow::readChecklist($record);
            $record->answers = json_decode($record->answers, true, flags: JSON_THROW_ON_ERROR);
            $record->assets = $workspace->records('job_equipment')->where('job_id', $record->id)
                ->join('equipment', 'equipment.id', '=', 'job_equipment.equipment_id')->get(['equipment.id', 'equipment.name']);
            $record->team = $workspace->records('job_assignments')->where('job_id', $record->id)
                ->join('technicians', 'technicians.id', '=', 'job_assignments.technician_id')->get(['technicians.id', 'technicians.name']);
            $record->site = $workspace->records('sites')->where('id', $record->site_id)->first(['id', 'name', 'address']);
            $record->customer = $workspace->records('customers')->where('id', $record->customer_id)->first(['id', 'name']);
            $record->evidence = $workspace->records('job_evidence')->where('job_id', $record->id)->pluck('sample');
            $record->reports = $workspace->records('reports')->where('job_id', $record->id)->orderByDesc('version')
                ->get(['id', 'locale', 'version', 'status']);
            $record->history = $workspace->records('job_events')->where('job_id', $record->id)->orderByDesc('created_at')
                ->get(['status', 'created_at', 'reason']);
        }
        if ($section === 'customers') {
            $record->sites = $workspace->records('sites')->where('customer_id', $record->id)->orderBy('name')->get(['id', 'name', 'address']);
            $record->jobs = $workspace->jobQuery()->where('customer_id', $record->id)->orderByDesc('created_at')
                ->limit(12)->get(['id', 'title', 'number', 'status', 'scheduled_at']);
        }
        if ($section === 'equipment') {
            $jobs = $workspace->records('job_equipment')->where('equipment_id', $record->id)->select('job_id');
            $record->jobs = $workspace->jobQuery()->whereIn('id', $jobs)->where('status', 'completed')->orderByDesc('completed_at')
                ->limit(20)->get(['id', 'title', 'number', 'status', 'completed_at']);
            $record->site = $workspace->records('sites')->where('id', $record->site_id)->first(['id', 'name', 'address']);
        }
        if ($section === 'maintenance' && in_array($workspace->role, ['owner', 'administrator'], true)) {
            $record->contacts = $workspace->records('maintenance_contact_logs')->where('maintenance_id', $record->id)
                ->orderByDesc('created_at')->limit(20)->get(['id', 'due_on', 'channel', 'result', 'notes', 'simulated']);
        }

        return $record;
    }
}
