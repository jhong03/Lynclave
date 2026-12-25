<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

final class WorkspaceController
{
    public function setup(Request $request): Response
    {
        abort_unless(config('service.mode') === 'standard', 404);

        return Inertia::render('service/setup', [
            'workspaces' => DB::table('workspace_members')->where('user_id', $request->user()->id)->where('active', true)
                ->join('workspaces', 'workspaces.id', '=', 'workspace_members.workspace_id')
                ->where('workspaces.type', 'standard')->get(['workspaces.id', 'workspaces.name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless(config('service.mode') === 'standard', 404);
        $name = $request->validate(['name' => 'required|string|max:120'])['name'];
        $id = (string) Str::uuid();

        DB::transaction(function () use ($request, $name, $id) {
            DB::table('workspaces')->insert(['id' => $id, 'name' => $name, 'type' => 'standard', 'created_at' => now()]);
            DB::table('workspace_members')->insert(['workspace_id' => $id, 'user_id' => $request->user()->id, 'role' => 'owner']);
        });

        $request->session()->put('workspace_id', $id);

        return redirect()->route('dashboard');
    }

    public function switch(Request $request): RedirectResponse
    {
        abort_unless(config('service.mode') === 'standard', 404);
        $id = $request->validate(['workspace' => 'required|uuid'])['workspace'];
        abort_unless(DB::table('workspace_members')->where('user_id', $request->user()->id)->where('active', true)
            ->where('workspace_id', $id)->join('workspaces', 'workspaces.id', '=', 'workspace_members.workspace_id')
            ->where('workspaces.type', 'standard')->exists(), 403);
        $request->session()->put('workspace_id', $id);

        return redirect()->route('dashboard');
    }
}
