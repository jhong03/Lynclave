<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('workspaces', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 120);
            $table->string('type', 16);
            $table->string('timezone', 64)->default('Asia/Kuala_Lumpur');
            $table->string('currency', 3)->default('MYR');
            $table->timestampsTz();
        });

        Schema::create('workspace_members', function (Blueprint $table) {
            $table->foreignUuid('workspace_id')->constrained('workspaces')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('role', 16);
            $table->primary(['workspace_id', 'user_id']);
            $table->index('user_id');
        });

        Schema::create('demo_sessions', function (Blueprint $table) {
            $table->string('token_hash', 64)->primary();
            $table->foreignUuid('workspace_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('persona', 24)->default('owner');
            $table->unsignedInteger('version')->default(1);
            $table->unsignedSmallInteger('resets')->default(0);
            $table->unsignedSmallInteger('reports')->default(0);
            $table->timestampTz('expires_at')->index();
            $table->timestampTz('idle_until')->index();
        });

        Schema::create('demo_capacity_lock', function (Blueprint $table) {
            $table->unsignedSmallInteger('id')->primary();
        });
        DB::table('demo_capacity_lock')->insert(['id' => 1]);

        Schema::create('customers', function (Blueprint $table) {
            $this->tenantRecord($table);
            $table->string('name', 120);
            $table->string('type', 16);
            $table->string('email')->nullable();
            $table->string('phone', 40)->nullable();
            $table->text('notes')->nullable();
        });

        Schema::create('sites', function (Blueprint $table) {
            $this->tenantRecord($table);
            $table->uuid('customer_id');
            $table->string('name', 120);
            $table->text('address');
            $table->unique(['workspace_id', 'customer_id', 'id']);
            $this->reference($table, 'customers', 'customer_id');
        });

        Schema::create('equipment', function (Blueprint $table) {
            $this->tenantRecord($table);
            $table->uuid('site_id');
            $table->string('name', 120);
            $table->string('category', 80);
            $table->string('serial', 120)->nullable();
            $table->string('manufacturer', 120)->nullable();
            $table->string('model', 120)->nullable();
            $table->date('installed_on')->nullable();
            $table->date('warranty_until')->nullable();
            $table->uuid('qr_token')->unique();
            $table->unique(['workspace_id', 'site_id', 'id']);
            $this->reference($table, 'sites', 'site_id');
        });

        Schema::create('technicians', function (Blueprint $table) {
            $this->tenantRecord($table);
            $table->string('name', 120);
            $table->foreignId('user_id')->nullable();
            $table->string('persona', 24)->nullable();
            $table->unique(['workspace_id', 'persona']);
            $table->unique(['workspace_id', 'user_id']);
            $table->foreign(['workspace_id', 'user_id'])
                ->references(['workspace_id', 'user_id'])->on('workspace_members')->cascadeOnDelete();
        });

        Schema::create('jobs', function (Blueprint $table) {
            $this->tenantRecord($table);
            $table->uuid('customer_id');
            $table->uuid('site_id');
            $table->string('number', 24);
            $table->string('title', 150);
            $table->string('service', 80);
            $table->string('status', 24)->default('draft');
            $table->string('priority', 16)->default('normal');
            $table->timestampTz('scheduled_at')->nullable();
            $table->timestampTz('scheduled_until')->nullable();
            $table->timestampTz('started_at')->nullable();
            $table->timestampTz('completed_at')->nullable();
            $table->text('description')->nullable();
            $table->text('completion_notes')->nullable();
            $table->jsonb('checklist');
            $table->jsonb('answers');
            $table->unique(['workspace_id', 'number']);
            $table->unique(['workspace_id', 'site_id', 'id']);
            $table->index(['workspace_id', 'status', 'scheduled_at']);
            $table->foreign(['workspace_id', 'customer_id', 'site_id'])
                ->references(['workspace_id', 'customer_id', 'id'])->on('sites')->cascadeOnDelete();
        });

        Schema::create('job_equipment', function (Blueprint $table) {
            $table->uuid('workspace_id');
            $table->uuid('site_id');
            $table->uuid('job_id');
            $table->uuid('equipment_id');
            $table->primary(['workspace_id', 'job_id', 'equipment_id']);
            $table->index(['workspace_id', 'equipment_id']);
            $table->foreign(['workspace_id', 'site_id', 'job_id'])
                ->references(['workspace_id', 'site_id', 'id'])->on('jobs')->cascadeOnDelete();
            $table->foreign(['workspace_id', 'site_id', 'equipment_id'])
                ->references(['workspace_id', 'site_id', 'id'])->on('equipment')->cascadeOnDelete();
        });

        Schema::create('job_assignments', function (Blueprint $table) {
            $table->uuid('workspace_id');
            $table->uuid('job_id');
            $table->uuid('technician_id');
            $table->primary(['workspace_id', 'job_id', 'technician_id']);
            $this->reference($table, 'jobs', 'job_id');
            $this->reference($table, 'technicians', 'technician_id');
        });

        Schema::create('job_events', function (Blueprint $table) {
            $this->tenantRecord($table);
            $table->uuid('job_id');
            $table->string('actor', 120);
            $table->string('status', 24);
            $table->text('reason')->nullable();
            $table->index(['workspace_id', 'job_id', 'created_at']);
            $this->reference($table, 'jobs', 'job_id');
        });

        Schema::create('job_evidence', function (Blueprint $table) {
            $this->tenantRecord($table);
            $table->uuid('job_id');
            $table->string('sample', 32);
            $table->unique(['workspace_id', 'job_id', 'sample']);
            $this->reference($table, 'jobs', 'job_id');
        });

        Schema::create('reports', function (Blueprint $table) {
            $this->tenantRecord($table);
            $table->uuid('job_id');
            $table->string('locale', 8);
            $table->unsignedInteger('version');
            $table->jsonb('snapshot');
            $table->string('status', 16);
            $table->binary('pdf')->nullable();
            $table->unique(['workspace_id', 'job_id', 'version']);
            $table->index(['workspace_id', 'status']);
            $this->reference($table, 'jobs', 'job_id');
        });

        Schema::create('maintenance', function (Blueprint $table) {
            $this->tenantRecord($table);
            $table->uuid('site_id');
            $table->uuid('equipment_id')->nullable();
            $table->string('title', 120);
            $table->string('service', 80);
            $table->unsignedSmallInteger('interval_days');
            $table->date('next_due');
            $table->index(['workspace_id', 'next_due']);
            $this->reference($table, 'sites', 'site_id');
            $table->foreign(['workspace_id', 'site_id', 'equipment_id'])
                ->references(['workspace_id', 'site_id', 'id'])->on('equipment')->cascadeOnDelete();
        });

        Schema::create('maintenance_occurrences', function (Blueprint $table) {
            $this->tenantRecord($table);
            $table->uuid('maintenance_id');
            $table->uuid('job_id');
            $table->date('due_on');
            $table->unique(['workspace_id', 'maintenance_id', 'due_on']);
            $table->unique(['workspace_id', 'job_id']);
            $this->reference($table, 'maintenance', 'maintenance_id');
            $this->reference($table, 'jobs', 'job_id');
        });

        Schema::create('audit_events', function (Blueprint $table) {
            $this->tenantRecord($table);
            $table->string('actor', 120);
            $table->string('action', 64);
            $table->uuid('subject_id')->nullable();
            $table->index(['workspace_id', 'created_at']);
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE workspaces ADD CHECK (type IN ('standard', 'demo'))");
            DB::statement("ALTER TABLE workspace_members ADD CHECK (role IN ('owner', 'administrator', 'technician', 'viewer'))");
            DB::statement('ALTER TABLE maintenance ADD CHECK (interval_days BETWEEN 1 AND 3650)');
            DB::statement('ALTER TABLE jobs ADD CHECK (scheduled_at IS NULL OR scheduled_until IS NULL OR scheduled_until > scheduled_at)');
            DB::statement('ALTER TABLE jobs ADD CHECK (completed_at IS NULL OR (started_at IS NOT NULL AND completed_at >= started_at))');
            DB::statement("ALTER TABLE jobs ADD CHECK (status IN ('draft', 'scheduled', 'assigned', 'in_progress', 'on_hold', 'completed', 'cancelled'))");
        }
    }

    private function tenantRecord(Blueprint $table): void
    {
        $table->uuid('id')->primary();
        $table->foreignUuid('workspace_id')->constrained()->cascadeOnDelete();
        $table->timestampsTz();
        $table->timestampTz('archived_at')->nullable();
        $table->unique(['workspace_id', 'id']);
    }

    private function reference(Blueprint $table, string $parent, string $column): void
    {
        $table->index(['workspace_id', $column]);
        $table->foreign(['workspace_id', $column])
            ->references(['workspace_id', 'id'])->on($parent)->cascadeOnDelete();
    }

    public function down(): void
    {
        foreach (['audit_events', 'maintenance_occurrences', 'maintenance', 'reports', 'job_evidence',
            'job_events', 'job_assignments', 'job_equipment', 'jobs', 'technicians', 'equipment',
            'sites', 'customers', 'demo_capacity_lock', 'demo_sessions', 'workspace_members', 'workspaces'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
