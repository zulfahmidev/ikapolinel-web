<?php

use App\Models\User;

/** The yellow call-to-action section is the last section before the footer. */
const HOME_CTA = 'main section:last-of-type';

it('invites guests to join and to see the alumni', function () {
    visit('/')
        ->assertSeeIn(HOME_CTA, 'Bergabunglah dengan Jejaring Alumni PNL')
        ->assertPresent(HOME_CTA.' a[href$="/register"]')
        ->assertPresent(HOME_CTA.' a[href$="/alumni"]')
        ->assertNoJavaScriptErrors();
});

it('sends unverified users to verify their alumni status', function () {
    $this->actingAs(User::factory()->create());

    visit('/')
        ->assertSeeIn(HOME_CTA, 'Verifikasi Status Alumni')
        ->assertPresent(HOME_CTA.' a[href$="/profile"]')
        ->assertPresent(HOME_CTA.' a[href$="/alumni"]');
});

it('only shows the alumni button to verified alumni', function () {
    $this->actingAs(User::factory()->verifiedAlumni()->create());

    visit('/')
        ->assertCount(HOME_CTA.' a', 1)
        ->assertPresent(HOME_CTA.' a[href$="/alumni"]');
});
