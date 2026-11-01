<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * One row per (application, recommender); kept permanently as the record
     * of who recommended, skipped or let a request expire (docs/DESIGN.md 4.7).
     */
    public function up(): void
    {
        Schema::create('recommendation_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumni_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('recommender_id')->constrained('users')->cascadeOnDelete();
            $table->string('recommender_email');
            $table->enum('status', ['pending', 'approved', 'skipped', 'expired', 'cancelled'])->default('pending');
            $table->timestamp('responded_at')->nullable();
            $table->timestamp('expires_at');
            $table->timestamps();

            $table->unique(['alumni_profile_id', 'recommender_id']);
            // The red dot query: pending, unexpired requests of one recommender.
            $table->index(['recommender_id', 'status', 'expires_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recommendation_requests');
    }
};
