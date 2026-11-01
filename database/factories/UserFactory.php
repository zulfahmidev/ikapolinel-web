<?php

namespace Database\Factories;

use App\Enums\RoleName;
use App\Models\AlumniProfile;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
        ];
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }

    public function admin(): static
    {
        return $this->afterCreating(fn (User $user) => $user->assignRole(RoleName::Admin));
    }

    public function superAdmin(): static
    {
        return $this->afterCreating(fn (User $user) => $user->assignRole(RoleName::SuperAdmin));
    }

    /**
     * A verified alumnus: verified alumni profile plus an empty profile row.
     */
    public function verifiedAlumni(): static
    {
        return $this->afterCreating(function (User $user) {
            AlumniProfile::factory()->verified()->for($user)->create();
            $user->profileOrCreate();
            $user->unsetRelation('alumniProfile');
        });
    }
}
