<?php

namespace Database\Factories;

use App\Enums\EmploymentType;
use App\Enums\JobStatus;
use App\Enums\WorkArrangement;
use App\Models\JobVacancy;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<JobVacancy>
 */
class JobVacancyFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => fake()->jobTitle(),
            'company_name' => fake()->company(),
            'location' => fake()->city(),
            'employment_type' => EmploymentType::FullTime,
            'work_arrangement' => WorkArrangement::Onsite,
            'description' => '<p>'.fake()->paragraph().'</p>',
            'apply_url' => 'https://karier.example/lamar',
            'deadline' => today()->addMonth(),
            'status' => JobStatus::Draft,
            'created_by' => User::factory(),
        ];
    }

    public function published(): static
    {
        return $this->state(fn () => ['status' => JobStatus::Published]);
    }
}
