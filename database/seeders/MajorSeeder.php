<?php

namespace Database\Seeders;

use App\Models\Major;
use Illuminate\Database\Seeder;

class MajorSeeder extends Seeder
{
    public const MAJORS = [
        'Teknik Sipil',
        'Teknik Mesin',
        'Teknik Elektro',
        'Teknik Kimia',
        'Tata Niaga',
        'Teknologi Informasi dan Komputer',
    ];

    public function run(): void
    {
        foreach (self::MAJORS as $name) {
            Major::query()->firstOrCreate(['name' => $name]);
        }
    }
}
