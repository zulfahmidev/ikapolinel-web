<?php

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Database\Seeders\SuperAdminSeeder;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;

it('forces seeded superadmin to change password first', function () {
    $u = User::factory()->superAdmin()->create(['must_change_password' => true]);
    $this->actingAs($u)->get('/admin')->assertRedirect(route('settings.password.edit'));
    $this->actingAs($u)->put(route('settings.password.update'), ['current_password' => 'password', 'password' => 'new-password-1', 'password_confirmation' => 'new-password-1']);
    expect($u->fresh()->must_change_password)->toBeFalse();
    $this->actingAs($u->fresh())->get('/admin')->assertOk();
});

it('tells the user why on the password page', function () {
    $u = User::factory()->create(['must_change_password' => true]);
    $this->actingAs($u)->get(route('settings.password.edit'))
        ->assertOk()
        ->assertInertia(fn (Assert $p) => $p->component('account/settings/password')->where('mustChangePassword', true));
});

it('still allows logging out', function () {
    $u = User::factory()->create(['must_change_password' => true]);
    $this->actingAs($u)->post(route('logout'))->assertRedirect('/');
    $this->assertGuest();
});

it('keeps the flag when the password update fails', function () {
    $u = User::factory()->create(['must_change_password' => true]);
    $this->actingAs($u)->put(route('settings.password.update'), ['current_password' => 'wrong', 'password' => 'new-password-1', 'password_confirmation' => 'new-password-1']);
    expect($u->fresh()->must_change_password)->toBeTrue();
});

it('does not redirect users without the flag', function () {
    $this->actingAs(User::factory()->create())->get(route('profile.show'))->assertOk();
});

it('clears the flag when the password is reset by email', function () {
    Notification::fake();
    $u = User::factory()->create(['must_change_password' => true]);
    $this->post(route('password.email'), ['email' => $u->email]);
    Notification::assertSentTo($u, ResetPassword::class, function (ResetPassword $n) use ($u) {
        $this->post(route('password.update'), ['token' => $n->token, 'email' => $u->email, 'password' => 'new-password-1', 'password_confirmation' => 'new-password-1']);

        return true;
    });
    expect($u->fresh()->must_change_password)->toBeFalse();
});

it('seeds the superadmin with a forced password change', function () {
    config(['ikapnl.superadmin.email' => 'root@ikapnl.test', 'ikapnl.superadmin.password' => 'secret123']);
    $this->seed([RoleSeeder::class, SuperAdminSeeder::class]);
    expect(User::firstWhere('email', 'root@ikapnl.test')->must_change_password)->toBeTrue();
});
