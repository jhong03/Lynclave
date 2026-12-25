<?php

namespace App\Domain\Core;

use App\Domain\Demo\DemoSession;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

final class ResolveWorkspace
{
    public function handle(Request $request, Closure $next, string $type): Response
    {
        return DB::transaction(function () use ($request, $next, $type) {
            if ($type === 'demo') {
                $context = app(DemoSession::class)->context($request);
                if (! $context) {
                    return redirect()->route('demo.expired');
                }
            } else {
                abort_unless(config('service.mode') === 'standard', 404);
                $user = $request->user();
                abort_unless($user !== null, 403);
                $memberships = DB::table('workspace_members')
                    ->where('user_id', $user->id)->where('active', true)->orderBy('workspace_id');
                $workspaceId = $request->session()->get('workspace_id') ?? $memberships->value('workspace_id');
                if (! $workspaceId) {
                    return redirect()->route('workspace.setup');
                }

                $workspace = DB::table('workspaces')->where('type', 'standard')->where('id', $workspaceId)->lockForUpdate()->first();
                $member = $memberships->where('workspace_id', $workspaceId)->first();
                abort_unless($workspace && $member, 403);

                $technician = DB::table('technicians')->where('workspace_id', $workspaceId)
                    ->where('user_id', $user->id)->whereNull('archived_at')->value('id');
                $context = new WorkspaceContext($workspace->id, $workspace->name, $workspace->timezone, $member->role, "user:$user->id", $technician);
            }

            $request->attributes->set(WorkspaceContext::class, $context);

            $response = $next($request);
            $response->setPrivate();
            $response->headers->addCacheControlDirective('no-store');

            return $response;
        });
    }

    public static function from(Request $request): WorkspaceContext
    {
        return $request->attributes->get(WorkspaceContext::class);
    }
}
