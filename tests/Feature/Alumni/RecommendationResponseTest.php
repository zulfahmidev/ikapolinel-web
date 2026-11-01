<?php

use App\Enums\AlumniStatus;
use App\Enums\RecommendationStatus;
use App\Models\AuditLog;
use App\Models\User;
use App\Services\AlumniVerificationService;

it('verifies automatically when approvals reach threshold, once', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    $requests->each(fn ($r) => app(AlumniVerificationService::class)->approve($r, $r->recommender));
    app(AlumniVerificationService::class)->evaluate($profile->fresh());
    expect($profile->fresh())->status->toBe(AlumniStatus::Verified)->verified_via->toBe('recommendation')
        ->and(AuditLog::where('action', 'alumni.auto_verified')->count())->toBe(1);
});

it('approves and skips through the routes with the addressed recommender only', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    $this->actingAs(User::factory()->verifiedAlumni()->create())->post(route('recommendations.approve', $requests[0]))->assertForbidden();
    $this->actingAs($requests[0]->recommender)->post(route('recommendations.approve', $requests[0]))->assertRedirect();
    $this->actingAs($requests[1]->recommender)->post(route('recommendations.skip', $requests[1]))->assertRedirect();
    expect($requests[0]->fresh()->status)->toBe(RecommendationStatus::Approved)->and($requests[0]->fresh()->responded_at)->not->toBeNull()
        ->and($requests[1]->fresh()->status)->toBe(RecommendationStatus::Skipped);
    $this->actingAs($requests[0]->recommender)->post(route('recommendations.skip', $requests[0]))->assertForbidden(); // already answered
});

it('cancels remaining pending requests once verified', function () {
    [$profile, $requests] = pendingApplicationWith(4);
    $service = app(AlumniVerificationService::class);
    foreach ($requests->take(3) as $r) {
        $service->approve($r, $r->recommender);
    }
    expect($requests[3]->fresh()->status)->toBe(RecommendationStatus::Cancelled);
});

it('hides skipped versus expired from the applicant', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    app(AlumniVerificationService::class)->skip($requests[0], $requests[0]->recommender);
    $requests[1]->update(['expires_at' => now()->subMinute()]);
    $response = $this->actingAs($profile->user)->get(route('profile.show'));
    $response->assertInertia(fn ($p) => $p->where('verification.status', 'pending')->where('verification.approved_count', 0)->where('verification.required', 3)
        ->where('verification.requests.0.display_status', 'unavailable')
        ->where('verification.requests.1.display_status', 'unavailable')
        ->where('verification.requests.2.display_status', 'pending'));
    expect(json_encode($response->inertiaProps('verification')))->not->toContain('skipped')->not->toContain('expired');
});

it('cancels pending requests of a revoked recommender', function () { // Review Focus #2
    [$profile, $requests] = pendingApplicationWith(3);
    $recommender = $requests->first()->recommender;
    app(AlumniVerificationService::class)->revoke($recommender->alumniProfile);
    expect($requests->first()->fresh()->status)->toBe(RecommendationStatus::Cancelled);
    $this->actingAs($recommender->fresh())->post(route('recommendations.approve', $requests->first()))->assertForbidden();
    $this->actingAs($profile->user)->get(route('profile.show'))->assertInertia(fn ($p) => $p->where('verification.requests.0.display_status', 'unavailable'));
});

it('refuses to approve an expired request', function () {
    [, $requests] = pendingApplicationWith(3);
    $requests[0]->update(['expires_at' => now()->subMinute()]);
    $this->actingAs($requests[0]->recommender)->post(route('recommendations.approve', $requests[0]))->assertForbidden();
});

it('lists pending and history tabs for recommenders', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    $rec = $requests[0]->recommender;
    $this->actingAs($rec)->get(route('recommendations.index'))->assertOk()->assertInertia(fn ($p) => $p->component('account/recommendations')
        ->where('tab', 'pending')->has('requests', 1)->where('requests.0.applicant.name', $profile->user->name)->where('pendingCount', 1));
    app(AlumniVerificationService::class)->approve($requests[0], $rec);
    $this->actingAs($rec)->get(route('recommendations.index', ['tab' => 'history']))->assertInertia(fn ($p) => $p->has('requests', 1)->where('requests.0.status', 'approved')->where('pendingCount', 0));
});
