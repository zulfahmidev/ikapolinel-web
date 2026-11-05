<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Where a linked post comes from: made inside the community or linked
     * from the site. Existing links were all made by site admins.
     */
    public function up(): void
    {
        Schema::table('community_posts', function (Blueprint $table) {
            $table->enum('origin', ['community', 'site'])->default('site')->after('post_type');
        });
    }

    public function down(): void
    {
        Schema::table('community_posts', function (Blueprint $table) {
            $table->dropColumn('origin');
        });
    }
};
