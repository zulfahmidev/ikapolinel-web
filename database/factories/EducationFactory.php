<?php

namespace Database\Factories;

use App\Models\Education;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Education>
 */
class EducationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'institution' => 'Universitas '.fake()->city(),
            'degree' => 'S1',
            'field_of_study' => 'Teknik Sipil',
            'start_year' => 2016,
            'end_year' => 2020,
        ];
    }
}
