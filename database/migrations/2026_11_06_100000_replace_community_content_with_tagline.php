<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Communities get a short tagline under their name; the description
     * (`summary`) grows to 2000 characters and becomes the "Tentang" tab.
     * The rich text profile content is dropped (agreed with the owner;
     * back up the database before running this on real data).
     */
    public function up(): void
    {
        Schema::table('communities', function (Blueprint $table) {
            $table->string('tagline', 120)->nullable()->after('name');
            $table->text('summary')->change();
            $table->dropColumn('content');
        });
    }

    public function down(): void
    {
        Schema::table('communities', function (Blueprint $table) {
            $table->longText('content')->nullable()->after('summary');
            $table->string('summary', 300)->change();
            $table->dropColumn('tagline');
        });
    }
};
