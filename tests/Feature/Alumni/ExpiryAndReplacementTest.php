<?php

use App\Enums\RecommendationStatus;
use App\Models\RecommendationRequest;
use App\Models\User;
use App\Services\AlumniVerificationService;
use Illuminate\Support\Facades\Artisan;

it('expires overdue requests and allows replacement up to five active and ten total', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    $this->travel(15)->days();
    $this->artisan('recommendations:expire')->assertSuccessful();
    expect($requests->every(fn ($r) => $r->fresh()->status === RecommendationStatus::Expired))->toBeTrue();

    $user = $profile->user;
    $more = User::factory()->verifiedAlumni()->count(8)->create();
    $this->actingAs($user)->post(route('alumni-verification.recommenders.store'), ['recommender_emails' => $more->take(6)->pluck('email')->all()])->assertSessionHasErrors('recommender_emails'); // > 5 active
    $this->actingAs($user)->post(route('alumni-verification.recommenders.store'), ['recommender_emails' => $more->take(5)->pluck('email')->all()])->assertSessionHasNoErrors();
    expect(RecommendationRequest::count())->toBe(8);

    // 8 total so far: two more would make 10, three would make 11.
    RecommendationRequest::query()->whereIn('recommender_email', $more->take(5)->pluck('email'))->update(['status' => 'skipped']);
    $extra = User::factory()->verifiedAlumni()->count(3)->create();
    $this->actingAs($user)->post(route('alumni-verification.recommenders.store'), ['recommender_emails' => $extra->pluck('email')->all()])->assertSessionHasErrors('recommender_emails');
    $this->actingAs($user)->post(route('alumni-verification.recommenders.store'), ['recommender_emails' => $extra->take(2)->pluck('email')->all()])->assertSessionHasNoErrors();
    expect(RecommendationRequest::count())->toBe(10);
});

it('does not let applicants re-ask someone already asked in this application', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    app(AlumniVerificationService::class)->skip($requests[0], $requests[0]->recommender);
    $this->actingAs($profile->user)->post(route('alumni-verification.recommenders.store'), ['recommender_emails' => [$requests[0]->recommender->email]])->assertSessionHasErrors('recommender_emails');
});

it('only adds recommenders to a pending application', function () {
    $this->actingAs(applicant())->post(route('alumni-verification.recommenders.store'), ['recommender_emails' => [User::factory()->verifiedAlumni()->create()->email]])->assertSessionHasErrors('recommender_emails');
});

it('schedules hourly expiry', function () {
    Artisan::call('schedule:list');
    expect(Artisan::output())->toContain('recommendations:expire');
});

it('offers adding recommenders only while active ones are below the threshold', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    $this->actingAs($profile->user)->get(route('profile.show'))->assertInertia(fn ($p) => $p->where('verification.can_add', false));
    app(AlumniVerificationService::class)->skip($requests[0], $requests[0]->recommender);
    $this->actingAs($profile->user)->get(route('profile.show'))->assertInertia(fn ($p) => $p->where('verification.can_add', true)->where('verification.slots_left', 3));
});
