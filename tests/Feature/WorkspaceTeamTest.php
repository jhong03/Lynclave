<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

final class WorkspaceTeamTest extends TestCase
{
    use RefreshDatabase;

    public function test_invitation_matches_verified_email_is_single_use_and_revocation_takes_effect(): void
    {
        config(['service.mode' => 'standard']);
        $this->withoutVite();
        $owner = User::factory()->create();
        $invitee = User::factory()->create();
        $other = User::factory()->create();

        $this->actingAs($owner)->post('/workspace', ['name' => 'Sample standard tenant'])->assertRedirect('/dashboard');
        $id = DB::table('workspaces')->where('type', 'standard')->value('id');

        $this->post('/work/team/invite', ['email' => $invitee->email, 'role' => 'owner'])->assertSessionHasErrors('role');
        $this->post('/work/team/invite', ['email' => $invitee->email, 'role' => 'technician'])->assertSessionHas('invite_code');
        $code = session('invite_code');
        $this->assertDatabaseHas('workspace_invitations', ['token_hash' => hash('sha256', $code), 'workspace_id' => $id]);

        $this->actingAs($other)->post('/workspace/join', ['code' => $code])->assertNotFound();
        $this->actingAs($invitee)->post('/workspace/join', ['code' => $code])->assertRedirect('/dashboard');
        $this->post('/workspace/join', ['code' => $code])->assertNotFound();
        $this->get('/work/team')->assertForbidden();
        $this->assertDatabaseHas('technicians', ['workspace_id' => $id, 'user_id' => $invitee->id]);

        $this->actingAs($owner)->delete('/work/team/'.$invitee->id)->assertRedirect();
        $this->actingAs($invitee)->get('/work')->assertForbidden();
        $this->assertDatabaseHas('workspace_members', ['workspace_id' => $id, 'user_id' => $invitee->id, 'active' => false]);

        $this->actingAs($owner)->post('/work/team/invite', [
            'email' => $invitee->email, 'role' => 'viewer',
        ])->assertSessionHas('invite_code');
        $expiredCode = session('invite_code');
        $this->travel(3)->days();
        $this->actingAs($invitee)->post('/workspace/join', ['code' => $expiredCode])->assertNotFound();
    }
}
