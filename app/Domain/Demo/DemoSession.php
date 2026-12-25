<?php

namespace App\Domain\Demo;

use App\Domain\Core\WorkspaceContext;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

final class DemoSession
{
    public const PERSONAS = [
        'owner' => 'owner', 'dispatcher' => 'administrator', 'viewer' => 'viewer',
        'technician-1' => 'technician', 'technician-2' => 'technician', 'technician-3' => 'technician',
        'technician-4' => 'technician', 'technician-5' => 'technician',
    ];

    public function available(): bool
    {
        return config('service.mode') === 'demo' && config('service.demo.enabled');
    }

    public function launch(Request $request): void
    {
        abort_unless($this->available() && config('service.demo.provisioning'), 503, __('service.demo_unavailable'));
        $token = $request->session()->get('demo_token');
        abort_unless(is_string($token), 419);

        DB::transaction(function () use ($token) {
            DB::table('demo_capacity_lock')->lockForUpdate()->find(1);
            $hash = hash('sha256', $token);
            $existing = DB::table('demo_sessions')->where('token_hash', $hash)->first();

            if ($existing && $this->active($existing)) {
                return;
            }

            abort_if($existing !== null, 409, __('service.demo_expired'));
            abort_if(DB::table('demo_sessions')->count() >= config('service.demo.capacity'), 503, __('service.demo_capacity'));

            $workspaceId = $this->provision();
            DB::table('demo_sessions')->insert([
                'token_hash' => $hash, 'workspace_id' => $workspaceId,
                'expires_at' => now()->addMinutes(config('service.demo.lifetime')),
                'idle_until' => now()->addMinutes(config('service.demo.idle')),
            ]);
            Log::info('demo.provisioned', ['workspace_id' => $workspaceId]);
        });
    }

    public function context(Request $request): ?WorkspaceContext
    {
        $token = $request->session()->get('demo_token');
        if (! $this->available() || ! is_string($token)) {
            return null;
        }

        $hash = hash('sha256', $token);
        $workspaceId = DB::table('demo_sessions')->where('token_hash', $hash)->value('workspace_id');
        $workspace = DB::table('workspaces')->where('type', 'demo')->where('id', $workspaceId)->lockForUpdate()->first();
        $session = DB::table('demo_sessions')->where('token_hash', $hash)->where('workspace_id', $workspaceId)->first();

        if (! $workspace || ! $session || ! $this->active($session)) {
            return null;
        }

        if (! $request->isMethodSafe()) {
            abort_unless((string) $session->version === (string) $request->input('version'), 409, __('service.stale'));
        }

        // Prefetch and background partial reloads must not renew idle access.
        if (! $request->headers->has('Purpose') && ! $request->headers->has('Sec-Purpose') && ! $request->headers->has('X-Inertia-Partial-Data') && ! $request->isMethod('HEAD')) {
            $session->idle_until = now()->addMinutes(config('service.demo.idle'))->min(Carbon::parse($session->expires_at));
            DB::table('demo_sessions')->where('token_hash', $hash)->update(['idle_until' => $session->idle_until]);
        }

        $technician = DB::table('technicians')->where('workspace_id', $workspaceId)
            ->where('persona', $session->persona)->value('id');

        return new WorkspaceContext($workspace->id, $workspace->name, $workspace->timezone,
            self::PERSONAS[$session->persona], $session->persona, $technician, $session);
    }

    public function switch(WorkspaceContext $workspace, string $persona): void
    {
        DB::table('demo_sessions')->where('workspace_id', $workspace->id)->update([
            'persona' => $persona, 'version' => $workspace->demo->version + 1,
        ]);
        $workspace->audit('demo.switch.'.$persona);
    }

    public function reset(WorkspaceContext $workspace): void
    {
        abort_unless(config('service.demo.reset'), 503, __('service.demo_unavailable'));
        abort_if($workspace->demo->resets >= config('service.demo.resets'), 429, __('service.quota'));
        $replacement = $this->provision();
        abort_unless($this->active($workspace->demo), 409, __('service.demo_expired'));

        DB::table('demo_sessions')->where('workspace_id', $workspace->id)->update([
            'workspace_id' => $replacement, 'persona' => 'owner',
            'version' => $workspace->demo->version + 1, 'resets' => $workspace->demo->resets + 1,
        ]);
        DB::table('workspaces')->where('type', 'demo')->where('id', $workspace->id)->delete();
        Log::info('demo.reset', ['workspace_id' => $replacement]);
    }

    public function expire(WorkspaceContext $workspace): void
    {
        DB::table('demo_sessions')->where('workspace_id', $workspace->id)->update(['idle_until' => now()]);
    }

    public function cleanup(int $limit = 25): int
    {
        $ids = DB::table('demo_sessions')->where(fn ($query) => $query->where('expires_at', '<=', now())
            ->orWhere('idle_until', '<=', now()))->orderBy('expires_at')->limit($limit)->pluck('workspace_id');

        $cleaned = 0;
        foreach ($ids as $id) {
            $cleaned += DB::transaction(function () use ($id) {
                $workspace = DB::table('workspaces')->where('type', 'demo')->where('id', $id)->lockForUpdate()->first();
                $session = DB::table('demo_sessions')->where('workspace_id', $id)->first();
                if (! $workspace || ! $session || $this->active($session)) {
                    return 0;
                }

                return DB::table('workspaces')->where('id', $id)->where('type', 'demo')->delete();
            });
        }

        return $cleaned;
    }

    public function active(\stdClass $session): bool
    {
        return Carbon::parse($session->expires_at)->isFuture() && Carbon::parse($session->idle_until)->isFuture();
    }

    private function provision(): string
    {
        $id = (string) Str::uuid();
        $name = 'Meridian Field Services';
        DB::table('workspaces')->insert(['id' => $id, 'name' => $name, 'type' => 'demo', 'created_at' => now()]);
        app(DemoDataset::class)->seed(new WorkspaceContext($id, $name, 'Asia/Kuala_Lumpur', 'owner', 'seed-v1', null));

        return $id;
    }
}
