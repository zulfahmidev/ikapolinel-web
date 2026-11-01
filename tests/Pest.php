<?php

use App\Models\AlumniProfile;
use App\Models\RecommendationRequest;
use App\Models\User;
use App\Services\AlumniVerificationService;
use App\Services\SettingService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Collection;
use Tests\BrowserTestCase;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| Pest feature tests run on the Laravel TestCase against the MySQL
| `ikapnl_testing` database (see phpunit.xml), refreshed per test.
|
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');

// Browser tests need built assets: run `npm run build` before `php artisan test tests/Browser`.
pest()->extend(BrowserTestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Browser');

/*
|--------------------------------------------------------------------------
| Alumni verification helpers
|--------------------------------------------------------------------------
*/

/** A user with complete PNL education who has not applied yet. */
function applicant(array $attributes = []): User
{
    return User::factory()
        ->has(AlumniProfile::factory()->unverified(), 'alumniProfile')
        ->create($attributes);
}

/**
 * A pending application with `$n` pending requests to fresh verified alumni.
 *
 * @return array{0: AlumniProfile, 1: Collection<int, RecommendationRequest>}
 */
function pendingApplicationWith(int $n = 3): array
{
    $applicant = applicant();
    $alumni = User::factory()->verifiedAlumni()->count(max($n, 3))->create();
    app(AlumniVerificationService::class)->submit($applicant, $alumni->pluck('email')->all());

    $profile = $applicant->alumniProfile->fresh();
    $requests = RecommendationRequest::query()->where('alumni_profile_id', $profile->id)->orderBy('id')->with('recommender')->get();

    return [$profile, $requests->take($n)->values()];
}

function settings_set(string $key, mixed $value): void
{
    app(SettingService::class)->set($key, $value);
}
