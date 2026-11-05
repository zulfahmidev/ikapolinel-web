<?php

namespace App\Services;

use App\Enums\RoleName;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Granting and revoking the admin role (docs/DESIGN.md 2.1). The superadmin
 * role is never changed here; only seeders and the console command do that.
 */
class AdminManagementService
{
    /**
     * @throws ValidationException
     */
    public function grantAdminByEmail(string $email): User
    {
        $user = User::query()->with('roles')->where('email', strtolower(trim($email)))->first();

        if (! $user) {
            throw ValidationException::withMessages(['email' => 'Akun dengan email ini belum terdaftar. Minta yang bersangkutan untuk registrasi terlebih dahulu.']);
        }

        if (! $user->hasVerifiedEmail()) {
            throw ValidationException::withMessages(['email' => 'Email akun ini belum diverifikasi. Minta yang bersangkutan untuk memverifikasi emailnya terlebih dahulu.']);
        }

        if ($user->isAdmin()) {
            throw ValidationException::withMessages(['email' => 'Akun ini sudah menjadi admin.']);
        }

        DB::transaction(function () use ($user) {
            $actor = auth()->user();
            $user->assignRole(RoleName::Admin, $actor instanceof User ? $actor : null);
        });

        return $user;
    }

    /**
     * @throws AuthorizationException
     */
    public function revokeAdmin(User $user): void
    {
        if ($user->isSuperAdmin()) {
            throw new AuthorizationException('Superadmin tidak dapat dicabut lewat admin panel.');
        }

        if (! $user->hasRole(RoleName::Admin)) {
            return;
        }

        DB::transaction(function () use ($user) {
            $user->removeRole(RoleName::Admin);
        });
    }
}
