<?php

namespace Database\Seeders;

use App\Enums\RoleName;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = config('ikapnl.superadmin.email');
        $password = config('ikapnl.superadmin.password');

        if (blank($email) || blank($password)) {
            $this->command?->warn('SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD are not set; skipping superadmin.');

            return;
        }

        $user = User::query()->firstOrNew(['email' => strtolower(trim($email))]);

        if (! $user->exists) {
            $user->forceFill([
                'name' => 'Superadmin',
                'password' => Hash::make($password),
                'email_verified_at' => now(),
            ])->save();
        }

        $user->assignRole(RoleName::SuperAdmin);
    }
}
