<?php

namespace Database\Factories;

use App\Enums\RecommendationStatus;
use App\Models\AlumniProfile;
use App\Models\RecommendationRequest;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RecommendationRequest>
 */
class RecommendationRequestFactory extends Factory
{
    public function definition(): array
    {
        return [
            'alumni_profile_id' => AlumniProfile::factory()->pending(),
            'recommender_id' => User::factory()->verifiedAlumni(),
            'recommender_email' => fn (array $attributes) => User::query()->whereKey($attributes['recommender_id'])->value('email'),
            'status' => RecommendationStatus::Pending,
            'expires_at' => now()->addDays(14),
        ];
    }
}
