<?php

namespace App\Jobs;

use App\Domain\Demo\DemoSession;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;
use Symfony\Component\Process\Process;
use Throwable;

final class RenderServiceReport implements ShouldQueue
{
    use Queueable;

    public int $timeout = 40;

    public int $tries = 1;

    public function __construct(public string $workspaceId, public string $reportId) {}

    public function handle(): void
    {
        $report = DB::transaction(function () {
            if (! $this->active()) {
                return null;
            }

            $report = $this->row()->where('status', 'queued')->first();
            if ($report) {
                $this->row()->update(['status' => 'rendering']);
            }

            return $report;
        });
        if (! $report) {
            return;
        }

        $directory = storage_path('app/private/print-'.Str::uuid());
        File::makeDirectory($directory, 0700, true);
        try {
            $snapshot = json_decode($report->snapshot, true, flags: JSON_THROW_ON_ERROR);
            File::put($directory.'/report.html', view('reports.service', [
                'report' => $snapshot, 'version' => $report->version, 'locale' => $report->locale,
            ])->render());
            $browser = config('service.pdf_browser');
            if (! is_string($browser) || ! is_file($browser)) {
                throw new RuntimeException('Report browser is unavailable.');
            }

            $process = new Process([
                $browser, '--headless', '--disable-gpu', '--disable-background-networking',
                '--disable-extensions', '--no-first-run', '--no-pdf-header-footer',
                '--user-data-dir='.$directory.'/browser', '--print-to-pdf='.$directory.'/report.pdf',
                'file:///'.ltrim(str_replace('\\', '/', $directory.'/report.html'), '/'),
            ], timeout: 25);
            $process->mustRun();
            $pdf = File::get($directory.'/report.pdf');
            if (! str_starts_with($pdf, '%PDF-') || strlen($pdf) > 2_000_000) {
                throw new RuntimeException('Invalid report artifact.');
            }

            DB::transaction(function () use ($pdf) {
                if ($this->active()) {
                    $this->row()->where('status', 'rendering')->update(['status' => 'ready', 'pdf' => base64_encode($pdf), 'updated_at' => now()]);
                }
            });
        } catch (Throwable $exception) {
            $this->failed($exception);
        } finally {
            File::deleteDirectory($directory);
        }
    }

    public function failed(?Throwable $exception): void
    {
        $this->row()->whereIn('status', ['queued', 'rendering'])->update(['status' => 'failed', 'updated_at' => now()]);
        Log::warning('report.failed', ['workspace_id' => $this->workspaceId, 'report_id' => $this->reportId, 'error_type' => $exception ? $exception::class : null]);
    }

    private function row(): Builder
    {
        return DB::table('reports')->where('workspace_id', $this->workspaceId)->where('id', $this->reportId);
    }

    private function active(): bool
    {
        $workspace = DB::table('workspaces')->where('id', $this->workspaceId)->lockForUpdate()->first();
        if (! $workspace) {
            return false;
        }
        if ($workspace->type === 'standard') {
            return config('service.mode') === 'standard';
        }
        $demo = app(DemoSession::class);
        $session = DB::table('demo_sessions')->where('workspace_id', $this->workspaceId)->first();

        return $demo->available() && config('service.demo.pdf') && $session && $demo->active($session);
    }
}
