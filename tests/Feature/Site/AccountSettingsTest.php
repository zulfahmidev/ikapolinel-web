<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

it('redirects /settings to the account page', function () {
    $this->actingAs(User::factory()->create())->get('/settings')->assertRedirect(route('settings.account.edit'));
});

it('renders the account and password settings pages', function (string $route, string $component) {
    $this->actingAs(User::factory()->create())
        ->get(route($route))
        ->assertInertia(fn (Assert $p) => $p->component($component));
})->with([
    ['settings.account.edit', 'account/settings/account'],
    ['settings.password.edit', 'account/settings/password'],
]);

it('blocks guests from settings', function () {
    $this->get(route('settings.account.edit'))->assertRedirect(route('login'));
    $this->get(route('settings.password.edit'))->assertRedirect(route('login'));
});

it('updates account name and email', function () {
    $u = User::factory()->create();
    $this->actingAs($u)
        ->patch(route('settings.account.update'), ['name' => 'Rina', 'email' => 'rina@example.com'])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('settings.account.edit'));
    expect($u->fresh())->name->toBe('Rina')->email->toBe('rina@example.com')->email_verified_at->toBeNull();
});

it('keeps email verification when the email is unchanged', function () {
    $u = User::factory()->create();
    $this->actingAs($u)->patch(route('settings.account.update'), ['name' => 'Rina', 'email' => $u->email]);
    expect($u->fresh()->email_verified_at)->not->toBeNull();
});

it('rejects an email used by another account', function () {
    $other = User::factory()->create();
    $this->actingAs(User::factory()->create())
        ->patch(route('settings.account.update'), ['name' => 'Rina', 'email' => $other->email])
        ->assertSessionHasErrors('email');
});

it('updates password with current password', function () {
    $u = User::factory()->create();
    $this->actingAs($u)
        ->from(route('settings.password.edit'))
        ->put(route('settings.password.update'), ['current_password' => 'password', 'password' => 'new-password-1', 'password_confirmation' => 'new-password-1'])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('settings.password.edit'));
    expect(Hash::check('new-password-1', $u->fresh()->password))->toBeTrue();
});

it('requires the correct current password', function () {
    $u = User::factory()->create();
    $this->actingAs($u)
        ->put(route('settings.password.update'), ['current_password' => 'wrong-password', 'password' => 'new-password-1', 'password_confirmation' => 'new-password-1'])
        ->assertSessionHasErrors('current_password');
    expect(Hash::check('password', $u->fresh()->password))->toBeTrue();
});
