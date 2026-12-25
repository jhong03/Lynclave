<?php

namespace App\Http\Controllers;

use App\Domain\Core\ResolveWorkspace;
use App\Domain\Core\WorkspaceContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

final class TeamController
{
    private const ROLES = ['administrator', 'technician', 'viewer'];

    public function show(Request $request): Response
    {
        $workspace = $this->owner($request);

        return Inertia::render('service/team', [
            'workspace' => $workspace->name,
            'members' => $workspace->records('workspace_members')->join('users', 'users.id', '=', 'workspace_members.user_id')
                ->orderBy('users.name')->get(['users.id', 'users.name', 'users.email', 'workspace_members.role', 'workspace_members.active']),
            'invite' => $request->session()->get('invite_code'),
        ]);
    }

    public function invite(Request $request): RedirectResponse
    {
        $workspace = $this->owner($request);
        $data = $request->validate(['email' => 'required|email:rfc|max:254', 'role' => ['required', Rule::in(self::ROLES)]]);
        $email = Str::lower($data['email']);
        abort_if($workspace->records('workspace_members')->where('active', true)
            ->join('users', 'users.id', '=', 'workspace_members.user_id')->whereRaw('LOWER(users.email) = ?', [$email])->exists(), 409);
        $code = Str::random(48);
        $workspace->records('workspace_invitations')->where('email', $email)->delete();
        DB::table('workspace_invitations')->insert([
            'workspace_id' => $workspace->id, 'email' => $email, 'role' => $data['role'],
            'invited_by' => $request->user()->id, 'token_hash' => hash('sha256', $code), 'expires_at' => now()->addDays(2),
        ]);
        $workspace->audit('member.invited');

        return back()->with('invite_code', $code);
    }

    public function revoke(Request $request, int $id): RedirectResponse
    {
        $workspace = $this->owner($request);
        $member = $workspace->records('workspace_members')->where('user_id', $id)->first();
        abort_unless($member && $member->role !== 'owner', 404);
        $workspace->records('workspace_members')->where('user_id', $id)->update(['active' => false]);
        $workspace->records('technicians')->where('user_id', $id)->update(['archived_at' => now()]);
        $workspace->audit('member.revoked');

        return back()->with('notice', __('service.saved'));
    }

    public function join(Request $request): RedirectResponse
    {
        $code = $request->validate(['code' => 'required|alpha_num:ascii|size:48'])['code'];
        $user = $request->user();
        $id = DB::transaction(function () use ($code, $user) {
            $hash = hash('sha256', $code);
            $id = DB::table('workspace_invitations')->where('token_hash', $hash)->value('workspace_id');
            $workspace = DB::table('workspaces')->where('type', 'standard')->where('id', $id)->lockForUpdate()->first();
            $invite = DB::table('workspace_invitations')->where('token_hash', $hash)->first();
            abort_unless($workspace && $invite && ! $invite->accepted_at && Carbon::parse($invite->expires_at)->isFuture()
                && hash_equals($invite->email, Str::lower($user->email)), 404);

            $qualified = ['workspace_id' => $id, 'user_id' => $user->id];
            $member = DB::table('workspace_members')->where($qualified)->first();
            abort_if($member?->active, 409);
            DB::table('workspace_members')->updateOrInsert($qualified, ['active' => true, 'role' => $invite->role]);
            if ($invite->role === 'technician') {
                $tech = DB::table('technicians')->where($qualified)->first();
                if ($tech) {
                    DB::table('technicians')->where($qualified)->update(['name' => $user->name, 'archived_at' => null]);
                } else {
                    $context = new WorkspaceContext($id, $workspace->name, $workspace->timezone,
                        $invite->role, "user:$user->id", null);
                    $context->insert('technicians', ['name' => $user->name, 'user_id' => $user->id]);
                }
            }
            DB::table('workspace_invitations')->where('token_hash', $hash)->update(['accepted_at' => now()]);

            return $id;
        });
        $request->session()->put('workspace_id', $id);

        return redirect()->route('dashboard');
    }

    private function owner(Request $request): WorkspaceContext
    {
        $workspace = ResolveWorkspace::from($request);
        abort_unless($workspace->demo === null && $workspace->role === 'owner', 403);

        return $workspace;
    }
}
