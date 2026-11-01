<?php

use App\Models\User;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;

it('renders rebuilt auth pages', function (string $route, string $component) {
    $this->get(route($route))->assertInertia(fn (Assert $p) => $p->component($component));
})->with([
    ['login', 'auth/login'],
    ['register', 'auth/register'],
    ['password.request', 'auth/forgot-password'],
]);

it('renders the reset password page', function () {
    $this->get(route('password.reset', ['token' => 'token', 'email' => 'budi@example.com']))
        ->assertInertia(fn (Assert $p) => $p->component('auth/reset-password')->where('email', 'budi@example.com'));
});

it('renders the verify email page for unverified users', function () {
    $this->actingAs(User::factory()->unverified()->create())
        ->get(route('verification.notice'))
        ->assertInertia(fn (Assert $p) => $p->component('auth/verify-email'));
});

it('renders the confirm password page', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('password.confirm'))
        ->assertInertia(fn (Assert $p) => $p->component('auth/confirm-password'));
});

it('renders the public home page', function () {
    $this->get(route('home'))->assertInertia(fn (Assert $p) => $p->component('public/home'));
});

it('has no two-factor, passkey or account deletion features', function () {
    expect(Route::has('two-factor.login'))->toBeFalse()
        ->and(Route::has('two-factor.enable'))->toBeFalse()
        ->and(Route::has('passkeys.store'))->toBeFalse()
        ->and(Route::has('well-known.passkeys'))->toBeFalse()
        ->and(Route::has('profile.destroy'))->toBeFalse()
        ->and(Route::has('security.edit'))->toBeFalse();
});
