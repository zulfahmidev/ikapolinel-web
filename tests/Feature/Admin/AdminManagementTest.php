<?php

use App\Models\User;

it('grants admin by email', function () {
    $target = User::factory()->create();
    $this->actingAs(User::factory()->superAdmin()->create())
        ->post(route('admin.admins.store'), ['email' => $target->email])->assertRedirect();
    expect($target->fresh()->isAdmin())->toBeTrue();
});

it('rejects unknown, unverified, or existing admin emails', function (Closure $make, string $message) {
    $email = $make();
    $this->actingAs(User::factory()->superAdmin()->create())
        ->post(route('admin.admins.store'), ['email' => $email])
        ->assertSessionHasErrors(['email' => $message]);
})->with([
    'unknown' => [fn () => 'nobody@example.com', 'Akun dengan email ini belum terdaftar. Minta yang bersangkutan untuk registrasi terlebih dahulu.'],
    'unverified' => [fn () => User::factory()->unverified()->create()->email, 'Email akun ini belum diverifikasi. Minta yang bersangkutan untuk memverifikasi emailnya terlebih dahulu.'],
    'already' => [fn () => User::factory()->admin()->create()->email, 'Akun ini sudah menjadi admin.'],
]);

it('revokes admin but never superadmin', function () {
    $super = User::factory()->superAdmin()->create();
    $admin = User::factory()->admin()->create();
    $this->actingAs($super)->delete(route('admin.admins.destroy', $admin))->assertRedirect();
    expect($admin->fresh()->isAdmin())->toBeFalse();
    $this->actingAs($super)->delete(route('admin.admins.destroy', User::factory()->superAdmin()->create()))->assertForbidden();
});
