<?php

use App\Models\AuditLog;
use App\Models\User;

it('grants admin by email and audits it', function () {
    $target = User::factory()->create();
    $this->actingAs(User::factory()->superAdmin()->create())
        ->post(route('admin.admins.store'), ['email' => $target->email])->assertRedirect();
    expect($target->fresh()->isAdmin())->toBeTrue()
        ->and(AuditLog::where('action', 'user.admin_granted')->where('subject_id', $target->id)->exists())->toBeTrue();
});

it('rejects unknown, unverified, or existing admin emails', function (Closure $make, string $msgKey) {
    $email = $make();
    $this->actingAs(User::factory()->superAdmin()->create())
        ->post(route('admin.admins.store'), ['email' => $email])
        ->assertSessionHasErrors(['email' => __($msgKey)]);
})->with([
    'unknown' => [fn () => 'nobody@example.com', 'admin.admins.not_registered'],
    'unverified' => [fn () => User::factory()->unverified()->create()->email, 'admin.admins.not_verified'],
    'already' => [fn () => User::factory()->admin()->create()->email, 'admin.admins.already_admin'],
]);

it('revokes admin but never superadmin', function () {
    $super = User::factory()->superAdmin()->create();
    $admin = User::factory()->admin()->create();
    $this->actingAs($super)->delete(route('admin.admins.destroy', $admin))->assertRedirect();
    expect($admin->fresh()->isAdmin())->toBeFalse();
    $this->actingAs($super)->delete(route('admin.admins.destroy', User::factory()->superAdmin()->create()))->assertForbidden();
});
