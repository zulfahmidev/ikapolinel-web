<?php

use App\Enums\AlumniStatus;
use App\Enums\RecommendationStatus;
use App\Models\AuditLog;
use App\Models\RecommendationRequest;
use App\Models\StudyProgram;
use App\Models\User;
use App\Services\AlumniVerificationService;

it('requires between minimum and five unique alumni emails', function () {
    $alumni = User::factory()->verifiedAlumni()->count(6)->create();
    $this->actingAs(applicant())->post(route('alumni-verification.store'), ['recommender_emails' => $alumni->take(2)->pluck('email')->all()])->assertSessionHasErrors('recommender_emails');
    $this->actingAs(applicant())->post(route('alumni-verification.store'), ['recommender_emails' => $alumni->pluck('email')->all()])->assertSessionHasErrors('recommender_emails');
    $emails = $alumni->take(3)->pluck('email')->all();
    $this->actingAs(applicant())->post(route('alumni-verification.store'), ['recommender_emails' => [...$emails, strtoupper($emails[0])]])->assertSessionHasErrors('recommender_emails'); // duplikat case-insensitive
    expect(RecommendationRequest::count())->toBe(0);
});

it('rejects non alumni and own email at submission', function () {
    $a = applicant();
    $alumni = User::factory()->verifiedAlumni()->count(2)->create();
    $this->actingAs($a)->post(route('alumni-verification.store'), ['recommender_emails' => [...$alumni->pluck('email')->all(), User::factory()->create()->email]])->assertSessionHasErrors('recommender_emails');
    $this->actingAs($a)->post(route('alumni-verification.store'), ['recommender_emails' => [...$alumni->pluck('email')->all(), $a->email]])->assertSessionHasErrors('recommender_emails');
    expect($a->alumniProfile->fresh()->status)->toBe(AlumniStatus::Unverified);
});

it('raises the minimum when threshold is 4', function () {
    settings_set('alumni.required_recommendations', 4);
    $alumni = User::factory()->verifiedAlumni()->count(4)->create();
    $this->actingAs(applicant())->post(route('alumni-verification.store'), ['recommender_emails' => $alumni->take(3)->pluck('email')->all()])->assertSessionHasErrors('recommender_emails');
    $this->actingAs(applicant())->post(route('alumni-verification.store'), ['recommender_emails' => $alumni->pluck('email')->all()])->assertSessionHasNoErrors();
});

it('blocks submission without complete pnl education or verified email', function () {
    $alumni = User::factory()->verifiedAlumni()->count(3)->create();
    $this->actingAs(User::factory()->create())->post(route('alumni-verification.store'), ['recommender_emails' => $alumni->pluck('email')->all()])->assertSessionHasErrors('recommender_emails');
    $unverifiedEmail = applicant(['email_verified_at' => null]);
    $this->actingAs($unverifiedEmail)->post(route('alumni-verification.store'), ['recommender_emails' => $alumni->pluck('email')->all()])->assertRedirect(route('verification.notice'));
});

it('creates pending application with expiring requests', function () {
    $a = applicant();
    $alumni = User::factory()->verifiedAlumni()->count(3)->create();
    $this->actingAs($a)->post(route('alumni-verification.store'), ['recommender_emails' => $alumni->pluck('email')->map(fn ($e) => ' '.strtoupper($e))->all()])->assertRedirect();
    $profile = $a->alumniProfile->fresh();
    expect($profile->status)->toBe(AlumniStatus::Pending)->and($profile->submitted_at)->not->toBeNull()
        ->and(RecommendationRequest::count())->toBe(3)
        ->and(RecommendationRequest::first()->expires_at->toDateString())->toBe(now()->addDays(14)->toDateString())
        ->and(RecommendationRequest::first()->recommender_email)->toBe($alumni->first()->email)
        ->and(AuditLog::where('action', 'alumni.application_submitted')->count())->toBe(1);
});

it('allows only one active application', function () {
    [$profile] = pendingApplicationWith(3);
    $others = User::factory()->verifiedAlumni()->count(3)->create();
    $this->actingAs($profile->user)->post(route('alumni-verification.store'), ['recommender_emails' => $others->pluck('email')->all()])->assertSessionHasErrors('recommender_emails');
});

it('locks pnl education while the application is pending', function () {
    [$profile] = pendingApplicationWith(3);
    $sp = StudyProgram::factory()->create();
    $this->actingAs($profile->user)->put(route('profile.sections.update', 'pnl-education'), ['major_id' => $sp->major_id, 'study_program_id' => $sp->id, 'entry_year' => 2010, 'graduation_year' => 2013])
        ->assertSessionHasErrors('major_id');
    expect($profile->fresh()->study_program_id)->not->toBe($sp->id);
});

it('lets a rejected applicant submit again and starts counting from zero', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    $service = app(AlumniVerificationService::class);
    $service->approve($requests[0], $requests[0]->recommender);
    $service->adminReject($profile->fresh());
    $alumni = [$requests[0]->recommender->email, ...User::factory()->verifiedAlumni()->count(2)->create()->pluck('email')->all()];
    $this->actingAs($profile->user)->post(route('alumni-verification.store'), ['recommender_emails' => $alumni])->assertSessionHasNoErrors();
    $fresh = $profile->fresh();
    expect($fresh->status)->toBe(AlumniStatus::Pending)
        ->and($service->approvedCount($fresh))->toBe(0)
        ->and($requests[0]->fresh()->status)->toBe(RecommendationStatus::Pending);
});
