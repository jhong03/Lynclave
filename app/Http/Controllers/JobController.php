<?php

namespace App\Http\Controllers;

use App\Domain\Core\ResolveWorkspace;
use App\Domain\Service\JobWorkflow;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

final class JobController
{
    public function save(Request $request, JobWorkflow $workflow, ?string $id = null): RedirectResponse
    {
        $workspace = ResolveWorkspace::from($request);
        $data = $request->validate([
            'site_id' => 'required|uuid', 'title' => 'required|string|max:150', 'service' => 'required|string|max:80',
            'priority' => 'required|in:low,normal,high,urgent', 'description' => 'nullable|string|max:3000',
            'scheduled_at' => 'nullable|date_format:Y-m-d\TH:i', 'scheduled_until' => 'nullable|date_format:Y-m-d\TH:i',
            'equipment' => 'array|max:30', 'equipment.*' => 'uuid|distinct',
            'technicians' => 'array|max:10', 'technicians.*' => 'uuid|distinct',
        ]);
        $id = $workflow->save($workspace, $data, $id ? $workspace->job($id) : null);

        return redirect(($workspace->demo ? '/demo/work' : '/work').'/jobs?record='.$id)->with('notice', __('service.saved'));
    }

    public function execute(Request $request, JobWorkflow $workflow, string $id): RedirectResponse
    {
        $workspace = ResolveWorkspace::from($request);
        $data = $request->validate([
            'status' => 'nullable|in:scheduled,assigned,in_progress,on_hold,completed,cancelled',
            'answers' => 'array|max:20', 'answers.*' => 'string|max:80|distinct',
            'notes' => 'nullable|string|max:3000', 'reason' => 'nullable|string|max:500',
            'evidence' => 'nullable|in:inspection,condition,completion',
        ]);
        $workflow->execute($workspace, $workspace->job($id), $data);

        return back()->with('notice', __('service.saved'));
    }

    public function repeat(Request $request, JobWorkflow $workflow, string $id): RedirectResponse
    {
        $workspace = ResolveWorkspace::from($request);
        $workspace->assertManager();
        $plan = $workspace->find('maintenance', $id);
        abort_if($plan->archived_at, 404);
        $data = $request->validate(['due_on' => 'required|date_format:Y-m-d']);
        $linked = $workspace->records('maintenance_occurrences')->where('maintenance_id', $id)
            ->where('due_on', $data['due_on'])->value('job_id');

        if (! $linked) {
            abort_unless($plan->next_due === $data['due_on'], 409, __('service.stale'));
            $linked = $workflow->save($workspace, [
                'site_id' => $plan->site_id, 'title' => $plan->title, 'service' => $plan->service,
                'priority' => 'normal', 'equipment' => $plan->equipment_id ? [$plan->equipment_id] : [],
            ]);
            $workspace->insert('maintenance_occurrences', ['maintenance_id' => $id, 'job_id' => $linked, 'due_on' => $plan->next_due]);
            $workspace->records('maintenance')->where('id', $id)->update([
                'next_due' => Carbon::parse($plan->next_due)->addDays($plan->interval_days)->toDateString(),
                'updated_at' => now(),
            ]);
        }

        return redirect(($workspace->demo ? '/demo/work' : '/work').'/jobs?record='.$linked);
    }
}
