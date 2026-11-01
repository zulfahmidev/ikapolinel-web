<?php

use App\Models\User;
use App\Services\AlumniVerificationService;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;

it('flags pending recommendations only while unanswered and unexpired', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    $rec = $requests->first()->recommender;
    $this->actingAs($rec)->get(route('profile.show'))->assertInertia(fn ($p) => $p->where('auth.user.has_pending_recommendations', true)
        ->has('pendingRecommendations', 1));
    app(AlumniVerificationService::class)->skip($requests->first(), $rec);
    $this->actingAs($rec)->get(route('profile.show'))->assertInertia(fn ($p) => $p->where('auth.user.has_pending_recommendations', false));
    $requests[1]->update(['expires_at' => now()->subMinute()]);
    $this->actingAs($requests[1]->recommender)->get(route('profile.show'))->assertInertia(fn ($p) => $p->where('auth.user.has_pending_recommendations', false));
    $this->actingAs(User::factory()->create())->get(route('profile.show'))->assertInertia(fn ($p) => $p->where('auth.user.has_pending_recommendations', false));
});

it('lets an active recommender view the applicant profile with nim', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    $profile->update(['nim' => '9876']);
    $profile->user->profileOrCreate()->update(['phone' => '0812', 'show_phone' => false]);
    $this->actingAs($requests[0]->recommender)->get(route('alumni.show', $profile->user))->assertOk()
        ->assertInertia(fn ($p) => $p->where('profile.nim', '9876')->missing('profile.phone')->missing('profile.birth_date'));
    app(AlumniVerificationService::class)->skip($requests[0], $requests[0]->recommender);
    $this->actingAs($requests[0]->recommender)->get(route('alumni.show', $profile->user))->assertNotFound();
});

it('sends no mail during verification', function () {
    Mail::fake();
    Notification::fake();
    [$profile, $requests] = pendingApplicationWith(3);
    $requests->each(fn ($r) => $this->actingAs($r->recommender)->post(route('recommendations.approve', $r)));
    Mail::assertNothingSent();
    Notification::assertNothingSent();
});
