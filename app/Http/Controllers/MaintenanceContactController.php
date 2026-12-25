<?php

namespace App\Http\Controllers;

use App\Domain\Core\ResolveWorkspace;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

final class MaintenanceContactController
{
    public function store(Request $request, string $id): RedirectResponse
    {
        $workspace = ResolveWorkspace::from($request);
        $workspace->assertManager();
        $plan = $workspace->find('maintenance', $id);
        abort_if($plan->archived_at, 404);
        $data = $request->validate([
            'channel' => 'required|in:email,phone,whatsapp',
            'result' => 'required|in:attempted,reached,follow_up,declined',
            'notes' => 'nullable|string|max:800',
            'due_on' => 'required|date_format:Y-m-d',
        ]);
        abort_unless($plan->next_due === $data['due_on'], 409, __('service.stale'));
        $workspace->quota('contacts', $workspace->records('maintenance_contact_logs'));
        $workspace->insert('maintenance_contact_logs', $data + [
            'maintenance_id' => $plan->id, 'actor' => $workspace->actor, 'simulated' => (bool) $workspace->demo,
        ]);
        $workspace->audit('maintenance.contact_logged', $plan->id);

        return back()->with('notice', __('service.saved'));
    }
}
