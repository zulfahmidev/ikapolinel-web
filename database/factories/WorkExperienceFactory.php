<?php

namespace Database\Factories;

use App\Enums\EmploymentType;
use App\Models\User;
use App\Models\WorkExperience;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<WorkExperience>
 */
class WorkExperienceFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => fake()->jobTitle(),
            'company' => fake()->company(),
            'employment_type' => EmploymentType::FullTime,
            'location' => fake()->city(),
            'start_date' => now()->subYears(3)->startOfMonth(),
            'end_date' => null,
            'is_current' => true,
        ];
    }
}
