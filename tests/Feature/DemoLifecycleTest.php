<?php

namespace Tests\Feature;

use App\Domain\Demo\DemoSession;
use App\Jobs\RenderServiceReport;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Str;
use Tests\TestCase;

final class DemoLifecycleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'service.mode' => 'demo', 'service.demo.enabled' => true, 'service.demo.guided' => true,
            'service.demo.capacity' => 20, 'service.demo.lifetime' => 120, 'service.demo.idle' => 30,
        ]);
        $this->withoutVite();
    }

    public function test_showcase_does_not_provision_a_session_and_guided_access_requires_opt_in(): void
    {
        config(['service.demo.guided' => false]);

        $this->get('/')->assertOk()
            ->assertInertia(fn ($page) => $page->component('welcome')->where('initialStory', 'service'))
            ->assertSessionMissing('demo_token');
        foreach (['cafe', 'beauty', 'education', 'hospitality', 'logistics', 'manufacturing'] as $industry) {
            $this->get('/?industry='.$industry)->assertOk()
                ->assertInertia(fn ($page) => $page->component('welcome')->where('initialStory', $industry));
        }
        $this->get('/?industry[]=cafe')->assertOk()
            ->assertInertia(fn ($page) => $page->component('welcome')->where('initialStory', 'service'));
        $this->get('/demo/guided')->assertNotFound();
        $this->post('/demo/launch', ['notice' => true])->assertNotFound();
        $this->assertDatabaseCount('demo_sessions', 0);

        config(['service.demo.guided' => true]);

        $this->get('/demo/guided')->assertOk()
            ->assertInertia(fn ($page) => $page->component('service/guided'))
            ->assertSessionHas('demo_token');
        $this->assertDatabaseCount('demo_sessions', 0);
    }

    public function test_provisioning_is_idempotent_and_dashboard_uses_real_records(): void
    {
        $token = Str::random(64);
        $id = $this->launch($token);
        $this->assertDatabaseCount('demo_sessions', 1);
        $this->assertDatabaseCount('customers', 30);
        $this->assertDatabaseCount('jobs', 124);

        $this->post('/demo/launch', ['notice' => true])->assertRedirect('/demo/work');
        $this->assertDatabaseCount('demo_sessions', 1);
        $this->get('/demo/work')->assertOk()->assertInertia(fn ($page) => $page
            ->component('service/operations')->where('metrics.completed', 100)->where('demo.persona', 'owner'));

        $this->withoutExceptionHandling();
        $this->withSession(['demo_token' => $token])->post('/demo/work/catalogue/customers', [
            'name' => 'Sample visitor customer', 'type' => 'commercial', 'version' => 1,
        ])->assertRedirect()->assertSessionHasNoErrors();
        $this->assertDatabaseHas('customers', ['workspace_id' => $id, 'name' => 'Sample visitor customer']);
        $this->assertDatabaseCount('customers', 31);
    }

    public function test_visitors_cannot_cross_workspace_boundaries_and_reset_only_replaces_one_workspace(): void
    {
        $tokenA = Str::random(64);
        $tokenB = Str::random(64);
        $workspaceA = $this->launch($tokenA);
        $workspaceB = $this->launch($tokenB);
        $customerB = DB::table('customers')->where('workspace_id', $workspaceB)->value('id');
        $jobB = DB::table('jobs')->where('workspace_id', $workspaceB)->value('id');

        $this->withSession(['demo_token' => $tokenA]);
        $this->get('/demo/work/customers?record='.$customerB)->assertNotFound();
        $this->post('/demo/work/jobs/'.$jobB.'/execute', ['status' => 'cancelled', 'version' => 1])->assertNotFound();
        $this->get('/demo/work/reports/'.Str::uuid())->assertNotFound();
        $this->post('/demo/work/reset', ['version' => 1, 'workspace_id' => $workspaceB])->assertRedirect('/demo/work');

        $this->assertDatabaseMissing('workspaces', ['id' => $workspaceA]);
        $this->assertDatabaseHas('workspaces', ['id' => $workspaceB]);
        $this->assertDatabaseHas('customers', ['id' => $customerB]);
        $this->assertDatabaseCount('customers', 60);
        $this->post('/demo/work/catalogue/customers', ['name' => 'Stale', 'type' => 'commercial', 'version' => 1])->assertConflict();
    }

    public function test_role_switch_is_enforced_by_backend_and_stale_tabs_cannot_mutate(): void
    {
        $workspace = $this->launch(Str::random(64));
        $this->post('/demo/work/persona', ['persona' => 'viewer', 'version' => 1])->assertRedirect('/demo/work');
        $this->post('/demo/work/catalogue/customers', ['name' => 'Stale', 'type' => 'commercial', 'version' => 1])->assertConflict();
        $this->post('/demo/work/catalogue/customers', ['name' => 'Denied', 'type' => 'commercial', 'version' => 2])->assertForbidden();
        $this->postJson('/demo/work/persona', ['persona' => 'root', 'version' => 2])->assertUnprocessable();
        $this->post('/demo/work/persona', ['persona' => 'technician-1', 'version' => 2])->assertRedirect('/demo/work');
        $this->get('/demo/work/customers')->assertNotFound();
        $unassigned = DB::table('jobs')->where('workspace_id', $workspace)->where('status', 'draft')->value('id');
        $this->get('/demo/work/jobs?record='.$unassigned)->assertNotFound();
        $this->post('/workspace', ['name' => 'Denied'])->assertNotFound();
        $this->post('/forgot-password', ['email' => 'test@example.invalid'])->assertNotFound();
    }

    public function test_site_based_job_can_be_completed_and_queued_for_reporting(): void
    {
        Queue::fake();
        $workspace = $this->launch(Str::random(64));
        $site = DB::table('sites')->where('workspace_id', $workspace)->first();
        $tech = DB::table('technicians')->where('workspace_id', $workspace)->where('persona', 'technician-1')->value('id');
        $this->post('/demo/work/jobs', [
            'site_id' => $site->id, 'title' => 'Sample floor cleaning', 'service' => 'Cleaning', 'priority' => 'normal',
            'scheduled_at' => now()->format('Y-m-d\TH:i'), 'technicians' => [$tech], 'version' => 1,
        ])->assertRedirect();

        $job = DB::table('jobs')->where('workspace_id', $workspace)->where('title', 'Sample floor cleaning')->first();
        $this->assertDatabaseMissing('job_equipment', ['job_id' => $job->id]);
        $this->post('/demo/work/persona', ['persona' => 'technician-1', 'version' => 1])->assertRedirect('/demo/work');
        $this->post('/demo/work/jobs/'.$job->id.'/execute', ['status' => 'in_progress', 'version' => 2])->assertRedirect();
        $this->post('/demo/work/jobs/'.$job->id.'/execute', ['status' => 'completed', 'version' => 2])->assertSessionHasErrors('notes');
        $this->post('/demo/work/jobs/'.$job->id.'/execute', [
            'status' => 'completed', 'version' => 2, 'answers' => ['inspect', 'perform', 'verify'],
            'notes' => '地板清洁已完成。', 'evidence' => 'completion',
        ])->assertRedirect();

        $this->assertDatabaseHas('jobs', ['id' => $job->id, 'status' => 'completed']);
        $this->assertDatabaseHas('job_evidence', ['job_id' => $job->id, 'sample' => 'completion']);
        $this->post('/demo/work/jobs/'.$job->id.'/report', ['locale' => 'zh-Hans', 'version' => 2])->assertRedirect();
        $this->post('/demo/work/jobs/'.$job->id.'/report', ['locale' => 'ms', 'version' => 2])->assertTooManyRequests();
        $this->assertDatabaseHas('reports', ['job_id' => $job->id, 'status' => 'queued', 'locale' => 'zh-Hans']);
        Queue::assertPushed(RenderServiceReport::class);
    }

    public function test_capacity_and_expiration_preserve_standard_workspaces(): void
    {
        config(['service.demo.capacity' => 1]);
        $token = Str::random(64);
        $workspace = $this->launch($token);
        $standard = (string) Str::uuid();
        DB::table('workspaces')->insert(['id' => $standard, 'name' => 'Standard', 'type' => 'standard']);
        $this->withSession(['demo_token' => Str::random(64)])
            ->post('/demo/launch', ['notice' => true])->assertServiceUnavailable();

        $this->travel(31)->minutes();
        $this->withSession(['demo_token' => $token])->post('/demo/work/catalogue/customers', [
            'name' => 'After expiry', 'type' => 'commercial', 'version' => 1,
        ])->assertRedirect('/demo/expired');

        $this->assertSame(1, app(DemoSession::class)->cleanup());
        $this->assertSame(0, app(DemoSession::class)->cleanup());
        $this->assertDatabaseMissing('workspaces', ['id' => $workspace]);
        $this->assertDatabaseHas('workspaces', ['id' => $standard]);
        $this->assertDatabaseCount('customers', 0);
    }

    public function test_maintenance_contact_logs_are_simulated_and_repeat_conversion_is_idempotent(): void
    {
        $workspace = $this->launch(Str::random(64));
        $plan = DB::table('maintenance')->where('workspace_id', $workspace)->first();

        $this->post('/demo/work/maintenance/'.$plan->id.'/contact', [
            'version' => 1, 'due_on' => $plan->next_due, 'channel' => 'whatsapp', 'result' => 'follow_up',
        ])->assertRedirect()->assertSessionHasNoErrors();
        $this->assertDatabaseHas('maintenance_contact_logs', [
            'workspace_id' => $workspace, 'maintenance_id' => $plan->id, 'simulated' => true,
        ]);

        $payload = ['version' => 1, 'due_on' => $plan->next_due];
        $repeat = '/demo/work/maintenance/'.$plan->id.'/repeat';
        $first = $this->post($repeat, $payload)->assertRedirect()->headers->get('Location');
        $this->post($repeat, $payload)->assertRedirect($first);
        $this->assertDatabaseCount('maintenance_occurrences', 1);
        $this->assertDatabaseCount('jobs', 125);
    }

    public function test_reset_and_interaction_do_not_extend_the_absolute_deadline(): void
    {
        config(['service.demo.lifetime' => 10, 'service.demo.idle' => 5]);
        $token = Str::random(64);
        $this->launch($token);
        $deadline = DB::table('demo_sessions')->value('expires_at');

        $this->travel(4)->minutes();
        $this->get('/demo/work')->assertOk();
        $this->travel(4)->minutes();
        $this->post('/demo/work/reset', ['version' => 1])->assertRedirect('/demo/work');
        $this->assertSame($deadline, DB::table('demo_sessions')->value('expires_at'));
        $this->travel(2)->minutes();
        $this->get('/demo/work')->assertRedirect('/demo/expired');
    }

    private function launch(string $token): string
    {
        $this->withSession(['demo_token' => $token])
            ->post('/demo/launch', ['notice' => true])->assertRedirect('/demo/work');

        return DB::table('demo_sessions')->where('token_hash', hash('sha256', $token))->value('workspace_id');
    }
}
