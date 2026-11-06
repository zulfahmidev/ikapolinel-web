<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Board positions of a community, nested through `parent_id`, and the
     * members holding them (docs/DESIGN.md 4.4). Positions belong entirely to
     * their community; holders to their position and membership row, so a
     * member who leaves loses their positions. A parent with children cannot
     * be deleted.
     */
    public function up(): void
    {
        Schema::create('community_positions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('community_id')->constrained()->cascadeOnDelete();
            $table->foreignId('parent_id')->nullable()->constrained('community_positions')->restrictOnDelete();
            $table->string('name', 100);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['community_id', 'parent_id', 'sort_order']);
        });

        Schema::create('community_position_holders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('community_position_id')->constrained()->cascadeOnDelete();
            $table->foreignId('community_member_id')->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['community_position_id', 'community_member_id'], 'community_position_holders_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('community_position_holders');
        Schema::dropIfExists('community_positions');
    }
};
