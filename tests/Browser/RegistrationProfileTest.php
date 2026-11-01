<?php

use App\Models\User;

it('registers, then fills the about section of the profile', function (int $width, int $height) {
    visit('/register')
        ->resize($width, $height)
        ->fill('name', 'Rina Amelia')
        ->fill('email', 'rina@example.com')
        ->fill('password', 'kata-sandi-panjang-1')
        ->fill('password_confirmation', 'kata-sandi-panjang-1')
        ->press('button[type="submit"]')
        ->assertPathIs('/email/verify')
        ->assertNoJavaScriptErrors();

    $user = User::query()->where('email', 'rina@example.com')->firstOrFail();
    expect($user->username)->toBe('rina-amelia');
    $user->markEmailAsVerified();

    $this->actingAs($user);

    visit('/profile')
        ->resize($width, $height)
        ->assertSee('Rina Amelia')
        ->press('Tambah ringkasan')
        ->fill('#profile-about', 'Alumni Teknik Sipil angkatan 2015.')
        ->press('[role="dialog"] button[type="submit"]')
        ->assertSee('Alumni Teknik Sipil angkatan 2015.')
        ->assertNoJavaScriptErrors();

    expect($user->fresh()->profile->about)->toBe('Alumni Teknik Sipil angkatan 2015.');
})->with([[360, 740], [1280, 800]]);
