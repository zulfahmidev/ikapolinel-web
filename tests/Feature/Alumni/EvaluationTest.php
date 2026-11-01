<?php

use App\Enums\AlumniStatus;
use App\Services\AlumniVerificationService;
use App\Services\SettingService;

it('reevaluates pending applications when threshold is lowered', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    app(AlumniVerificationService::class)->approve($requests[0], $requests[0]->recommender);
    app(AlumniVerificationService::class)->approve($requests[1], $requests[1]->recommender);
    app(SettingService::class)->set('alumni.required_recommendations', 2); // listener → job (queue sync di test)
    expect($profile->fresh()->status)->toBe(AlumniStatus::Verified);
});

it('keeps applications pending when the threshold rises', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    app(AlumniVerificationService::class)->approve($requests[0], $requests[0]->recommender);
    app(AlumniVerificationService::class)->approve($requests[1], $requests[1]->recommender);
    app(SettingService::class)->set('alumni.required_recommendations', 4);
    app(AlumniVerificationService::class)->approve($requests[2], $requests[2]->recommender);
    expect($profile->fresh()->status)->toBe(AlumniStatus::Pending);
});

it('evaluate is idempotent and ignores non pending profiles', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    $service = app(AlumniVerificationService::class);
    expect($service->evaluate($profile))->toBeFalse();
    $requests->each(fn ($r) => $service->approve($r, $r->recommender));
    expect($service->evaluate($profile->fresh()))->toBeFalse()->and($service->reevaluatePending())->toBe(0);
});
