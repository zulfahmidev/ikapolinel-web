<?php

use App\Enums\AlumniStatus;
use App\Enums\RecommendationStatus;
use App\Models\RecommendationRequest;
use App\Models\User;

it('asks verified alumni for recommendations from Profil Saya', function (int $width, int $height) {
    $applicant = applicant();
    $alumni = User::factory()->verifiedAlumni()->count(3)->create();
    $this->actingAs($applicant);

    $page = visit('/profile')->resize($width, $height)->press('Ajukan Verifikasi');

    foreach ($alumni as $alumnus) {
        $page->type('[role="dialog"] input[type="email"]', $alumnus->email)
            ->keys('[role="dialog"] input[type="email"]', 'Enter');
    }

    $page->assertSee('3 email valid')
        ->press('[role="dialog"] button:has-text("Kirim Permintaan")')
        ->assertSee('Menunggu rekomendasi')
        ->assertSee('0 dari 3 rekomendasi diterima')
        ->assertNoJavaScriptErrors();

    expect($applicant->alumniProfile->fresh()->status)->toBe(AlumniStatus::Pending)
        ->and(RecommendationRequest::count())->toBe(3);
})->with([[360, 740], [1280, 800]]);

it('lets a recommender recommend from /recommendations', function (int $width, int $height) {
    [$profile, $requests] = pendingApplicationWith(3);
    $this->actingAs($requests[0]->recommender);

    visit('/recommendations')
        ->resize($width, $height)
        ->assertSee($profile->user->name)
        ->press('Rekomendasikan')
        ->assertSee('Saya mengenal '.$profile->user->name.' dan menyatakan bahwa ia adalah alumni Politeknik Negeri Lhokseumawe.')
        ->press('[role="dialog"] button:has-text("Rekomendasikan")')
        ->assertSee('Tidak ada permintaan yang menunggu.')
        ->assertNoJavaScriptErrors();

    expect($requests[0]->fresh()->status)->toBe(RecommendationStatus::Approved);
})->with([[360, 740], [1280, 800]]);
