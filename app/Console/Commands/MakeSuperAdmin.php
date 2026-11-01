<?php

namespace App\Console\Commands;

use App\Enums\RoleName;
use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('app:make-superadmin {email : Email of an existing account}')]
#[Description('Grant the superadmin role to an existing account (emergency use only)')]
class MakeSuperAdmin extends Command
{
    public function handle(): int
    {
        $email = strtolower(trim((string) $this->argument('email')));
        $user = User::query()->where('email', $email)->first();

        if (! $user) {
            $this->error("No account found for {$email}.");

            return self::FAILURE;
        }

        $user->assignRole(RoleName::SuperAdmin);
        $this->info("{$user->email} is now a superadmin.");

        return self::SUCCESS;
    }
}
