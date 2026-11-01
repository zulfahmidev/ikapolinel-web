<?php

namespace Database\Seeders;

use App\Models\Major;
use App\Models\StudyProgram;
use Illuminate\Database\Seeder;

/**
 * Seeds study programs from database/data/study_programs.php when that file
 * exists. The official list is supplied by the client (or entered through
 * the admin panel); without the file nothing is seeded.
 *
 * File format: [['major' => 'Teknik Sipil', 'name' => '...', 'level' => 'd3', 'is_active' => true], ...]
 */
class StudyProgramSeeder extends Seeder
{
    public function run(): void
    {
        $path = database_path('data/study_programs.php');

        if (! file_exists($path)) {
            return;
        }

        /** @var list<array{major: string, name: string, level: string, is_active?: bool}> $rows */
        $rows = require $path;

        foreach ($rows as $row) {
            $major = Major::query()->firstOrCreate(['name' => $row['major']]);

            StudyProgram::query()->firstOrCreate(
                ['major_id' => $major->id, 'name' => $row['name']],
                ['level' => $row['level'], 'is_active' => $row['is_active'] ?? true],
            );
        }
    }
}
