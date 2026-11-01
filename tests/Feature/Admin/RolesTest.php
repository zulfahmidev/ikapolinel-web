<?php

use App\Enums\RoleName;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Database\Seeders\SuperAdminSeeder;

it('gives new users no role rows', fn () => expect(User::factory()->create()->roles)->toBeEmpty());

it('treats superadmin as admin', function () {
    $u = User::factory()->superAdmin()->create();
    expect($u->isAdmin())->toBeTrue()->and($u->isSuperAdmin())->toBeTrue()->and($u->hasRole(RoleName::Admin))->toBeFalse();
});

it('seeds superadmin from env', function () {
    config(['ikapnl.superadmin.email' => 'root@ikapnl.test', 'ikapnl.superadmin.password' => 'secret123']);
    $this->seed([RoleSeeder::class, SuperAdminSeeder::class]);
    expect(User::firstWhere('email', 'root@ikapnl.test')->isSuperAdmin())->toBeTrue();
});

it('promotes via console command', function () {
    $u = User::factory()->create();
    $this->artisan('app:make-superadmin', ['email' => $u->email])->assertSuccessful();
    expect($u->fresh()->isSuperAdmin())->toBeTrue();
});
