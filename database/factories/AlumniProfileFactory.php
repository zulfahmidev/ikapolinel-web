<?php

namespace Database\Factories;

use App\Enums\AlumniStatus;
use App\Models\AlumniProfile;
use App\Models\StudyProgram;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AlumniProfile>
 */
class AlumniProfileFactory extends Factory
{
    public function definition(): array
    {
        $entry = fake()->numberBetween(2000, now()->year - 4);

        return [
            'user_id' => User::factory(),
            'study_program_id' => StudyProgram::factory(),
            'major_id' => fn (array $attributes) => StudyProgram::query()->whereKey($attributes['study_program_id'])->value('major_id'),
            'entry_year' => $entry,
            'graduation_year' => $entry + 3,
            'status' => AlumniStatus::Unverified,
        ];
    }

    public function unverified(): static
    {
        return $this->state(fn () => ['status' => AlumniStatus::Unverified, 'submitted_at' => null, 'verified_at' => null, 'verified_via' => null]);
    }

    public function pending(): static
    {
        return $this->state(fn () => ['status' => AlumniStatus::Pending, 'submitted_at' => now()]);
    }

    public function verified(): static
    {
        return $this->state(fn () => [
            'status' => AlumniStatus::Verified,
            'submitted_at' => now()->subDays(3),
            'verified_at' => now()->subDay(),
            'verified_via' => 'admin',
        ]);
    }
}
