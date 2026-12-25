<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('maintenance_contact_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('workspace_id');
            $table->uuid('maintenance_id');
            $table->date('due_on');
            $table->string('channel', 16);
            $table->string('result', 20);
            $table->string('actor', 120);
            $table->boolean('simulated');
            $table->text('notes')->nullable();
            $table->timestampsTz();
            $table->timestampTz('archived_at')->nullable();
            $table->index(['workspace_id', 'maintenance_id', 'due_on', 'created_at'], 'maintenance_contact_lookup');
            $table->foreign(['workspace_id', 'maintenance_id'], 'maintenance_contact_scope')
                ->references(['workspace_id', 'id'])->on('maintenance')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('maintenance_contact_logs');
    }
};
