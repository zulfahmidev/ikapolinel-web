<?php

namespace Database\Factories;

use App\Models\Community;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Community>
 */
class CommunityFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => 'Komunitas '.ucfirst(fake()->unique()->word()).' '.fake()->word(),
            'summary' => fake()->sentence(),
            'content' => '<p>'.fake()->paragraph().'</p>',
            'created_by' => User::factory(),
        ];
    }
}
