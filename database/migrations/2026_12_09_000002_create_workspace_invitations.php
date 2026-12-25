<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('workspace_members', function (Blueprint $table) {
            $table->boolean('active')->default(true);
        });

        Schema::create('workspace_invitations', function (Blueprint $table) {
            $table->string('token_hash', 64)->primary();
            $table->foreignUuid('workspace_id')->constrained()->cascadeOnDelete();
            $table->foreignId('invited_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('email', 254);
            $table->string('role', 16);
            $table->timestampTz('expires_at');
            $table->timestampTz('accepted_at')->nullable();
            $table->unique(['workspace_id', 'email']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('workspace_invitations');
        Schema::table('workspace_members', function (Blueprint $table) {
            $table->dropColumn('active');
        });
    }
};
