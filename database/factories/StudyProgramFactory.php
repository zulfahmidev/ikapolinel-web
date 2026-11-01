<?php

namespace Database\Factories;

use App\Enums\StudyLevel;
use App\Models\Major;
use App\Models\StudyProgram;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StudyProgram>
 */
class StudyProgramFactory extends Factory
{
    public function definition(): array
    {
        return [
            'major_id' => Major::factory(),
            'name' => 'Teknik '.ucfirst(fake()->unique()->word()),
            'level' => fake()->randomElement(StudyLevel::cases()),
            'is_active' => true,
        ];
    }
}
