<?php

namespace App\Http\Controllers;

use App\Domain\Core\ResolveWorkspace;
use App\Domain\Service\JobWorkflow;
use App\Jobs\RenderServiceReport;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

final class ReportController
{
    public function store(Request $request, string $id): Response
    {
        $workspace = ResolveWorkspace::from($request);
        abort_unless($workspace->role !== 'viewer', 403);
        $job = $workspace->job($id);
        abort_unless($job->status === 'completed', 409);
        $locale = $request->validate(['locale' => 'required|in:en,ms,zh-Hans'])['locale'];
        $pending = $workspace->records('reports')->whereIn('status', ['queued', 'rendering']);
        abort_if($pending->exists(), 429, __('service.report_pending'));

        if ($workspace->demo) {
            abort_unless(config('service.demo.pdf'), 503, __('service.demo_unavailable'));
            abort_if($workspace->demo->reports >= config('service.demo.limits.reports'), 429, __('service.quota'));
            DB::table('demo_sessions')->where('workspace_id', $workspace->id)->increment('reports');
        }

        $snapshot = [
            'demo' => $workspace->demo !== null,
            'workspace' => $workspace->name,
            'job' => $job,
            'customer' => $workspace->find('customers', $job->customer_id)->name,
            'site' => $workspace->find('sites', $job->site_id),
            'equipment' => $workspace->records('job_equipment')->where('job_id', $id)
                ->join('equipment', 'equipment.id', '=', 'job_equipment.equipment_id')->pluck('equipment.name'),
            'evidence' => $workspace->records('job_evidence')->where('job_id', $id)->pluck('sample'),
            'checklist' => array_values(JobWorkflow::readChecklist($job)),
            'timezone' => $workspace->timezone,
        ];

        $nextVersion = 1 + (int) $workspace->records('reports')->where('job_id', $id)->max('version');
        $report = $workspace->insert('reports', [
            'job_id' => $id, 'version' => $nextVersion, 'locale' => $locale,
            'snapshot' => json_encode($snapshot, JSON_THROW_ON_ERROR), 'status' => 'queued',
        ]);
        RenderServiceReport::dispatch($workspace->id, $report)->afterCommit();

        return back()->with('notice', __('service.report_queued'));
    }

    public function download(Request $request, string $id): Response
    {
        $workspace = ResolveWorkspace::from($request);
        $report = $workspace->find('reports', $id);
        $job = $workspace->job($report->job_id);
        abort_unless($report->status === 'ready' && $report->pdf, 404);
        $encoded = is_resource($report->pdf) ? stream_get_contents($report->pdf) : $report->pdf;
        $pdf = base64_decode($encoded, true);
        abort_unless($pdf !== false, 500);

        return response($pdf, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="'.$job->number.'-v'.$report->version.'.pdf"',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
