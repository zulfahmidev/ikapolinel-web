<?php

namespace Database\Seeders;

use App\Models\CommunityCategory;
use Illuminate\Database\Seeder;

class CommunityCategorySeeder extends Seeder
{
    public const CATEGORIES = [
        'Jurusan',
        'Regional',
        'Profesional',
    ];

    public function run(): void
    {
        foreach (self::CATEGORIES as $name) {
            CommunityCategory::query()->firstOrCreate(['name' => $name]);
        }
    }
}
