<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Polymorphic link between a community and a post (news or event).
     * `post_id` has no foreign key; links are removed by HasCommunities when
     * a post is force deleted. `event` is listed now so Task 5 needs no ALTER.
     */
    public function up(): void
    {
        Schema::create('community_posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('community_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('post_id');
            $table->enum('post_type', ['news', 'event']);

            $table->unique(['community_id', 'post_type', 'post_id']);
            $table->index(['post_type', 'post_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('community_posts');
    }
};
