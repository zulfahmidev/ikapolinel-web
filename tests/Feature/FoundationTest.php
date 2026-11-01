<?php

use App\Models\User;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;

it('redirects to profile after login', function () {
    $user = User::factory()->create();
    $this->post(route('login'), ['email' => $user->email, 'password' => 'password'])
        ->assertRedirect(route('profile.show'));
});

it('redirects to profile after registration', function () {
    $this->post(route('register'), [
        'name' => 'Budi', 'email' => 'budi@example.com',
        'password' => 'password', 'password_confirmation' => 'password',
    ])->assertRedirect(route('profile.show'));
});

it('removes dashboard and appearance routes', function () {
    expect(Route::has('dashboard'))->toBeFalse();
    $this->actingAs(User::factory()->create())->get('/settings/appearance')->assertNotFound();
});

it('renders profile page for verified users and blocks guests', function () {
    $this->get(route('profile.show'))->assertRedirect(route('login'));
    $this->actingAs(User::factory()->create())->get(route('profile.show'))
        ->assertInertia(fn (Assert $page) => $page->component('account/profile'));
});

it('uses indonesian validation messages', function () {
    expect(app()->getLocale())->toBe('id')
        ->and(__('validation.required', ['attribute' => 'email']))->toContain('wajib');
});

it('forces the light color scheme', function () {
    $this->get('/')->assertSee('<meta name="color-scheme" content="light">', false)
        ->assertDontSee('appearance', false);
});

it('links the IKAPNL logo favicons', function () {
    $this->get('/')->assertOk()
        ->assertSee('<link rel="icon" href="/favicon.ico" sizes="any">', false)
        ->assertSee('<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192">', false)
        ->assertSee('<link rel="apple-touch-icon" href="/apple-touch-icon.png">', false)
        ->assertDontSee('favicon.svg', false);
    foreach (['favicon.ico', 'favicon-192.png', 'apple-touch-icon.png', 'images/logo-ikapnl-256.webp', 'images/logo-ikapnl-512.webp'] as $file) {
        expect(public_path($file))->toBeFile();
    }
});
