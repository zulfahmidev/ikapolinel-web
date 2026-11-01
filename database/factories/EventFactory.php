<?php

namespace Database\Factories;

use App\Enums\LocationType;
use App\Enums\PublishStatus;
use App\Models\Event;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Event>
 */
class EventFactory extends Factory
{
    public function definition(): array
    {
        $start = now()->addDays(fake()->numberBetween(1, 30))->setTime(9, 0);

        return [
            'title' => rtrim(fake()->sentence(4), '.'),
            'description' => '<p>'.fake()->paragraph().'</p>',
            'starts_at' => $start,
            'ends_at' => $start->addHours(3),
            'location_type' => LocationType::Offline,
            'location_name' => 'Aula Politeknik Negeri Lhokseumawe',
            'status' => PublishStatus::Draft,
            'created_by' => User::factory(),
        ];
    }

    public function published(): static
    {
        return $this->state(fn () => ['status' => PublishStatus::Published]);
    }
}
