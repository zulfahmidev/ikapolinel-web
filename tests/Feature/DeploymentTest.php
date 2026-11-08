<?php

use App\Enums\RoleName;
use App\Models\Major;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\MajorSeeder;

it('seeds an empty database including the superadmin', function () {
    config(['ikapnl.superadmin.email' => 'root@ikapnl.test', 'ikapnl.superadmin.password' => 'secret123']);

    $this->seed(DatabaseSeeder::class);

    $admin = User::query()->where('email', 'root@ikapnl.test')->firstOrFail();
    expect($admin->username)->not->toBeEmpty()
        ->and($admin->hasRole(RoleName::SuperAdmin))->toBeTrue()
        ->and(Major::query()->count())->toBe(count(MajorSeeder::MAJORS));
});

it('trusts forwarded https from the reverse proxy', function () {
    $this->get('/up', ['X-Forwarded-Proto' => 'https', 'X-Forwarded-Host' => 'ikapnl.example.com'])
        ->assertOk();

    expect(request()->isSecure())->toBeTrue()
        ->and(url('/'))->toBe('https://ikapnl.example.com');
});
