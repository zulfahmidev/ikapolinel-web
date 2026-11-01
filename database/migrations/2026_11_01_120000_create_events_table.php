<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->longText('description');
            $table->string('cover_path')->nullable();
            $table->dateTime('starts_at')->index();
            $table->dateTime('ends_at');
            $table->enum('location_type', ['offline', 'online', 'hybrid']);
            $table->string('location_name')->nullable();
            $table->text('location_address')->nullable();
            $table->string('online_url')->nullable();
            $table->string('registration_url')->nullable();
            $table->enum('status', ['draft', 'published'])->default('draft');
            $table->foreignId('created_by')->constrained('users');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
