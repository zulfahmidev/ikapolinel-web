<?php

namespace App\Services;

use App\Enums\AuditAction;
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
    public function __construct(private AuditLogger $audit) {}

    /**
     * @throws ValidationException
     */
    public function grantAdminByEmail(string $email): User
    {
        $user = User::query()->with('roles')->where('email', strtolower(trim($email)))->first();

        if (! $user) {
            throw ValidationException::withMessages(['email' => __('admin.admins.not_registered')]);
        }

        if (! $user->hasVerifiedEmail()) {
            throw ValidationException::withMessages(['email' => __('admin.admins.not_verified')]);
        }

        if ($user->isAdmin()) {
            throw ValidationException::withMessages(['email' => __('admin.admins.already_admin')]);
        }

        DB::transaction(function () use ($user) {
            $actor = auth()->user();
            $user->assignRole(RoleName::Admin, $actor instanceof User ? $actor : null);
            $this->audit->log(AuditAction::UserAdminGranted, $user);
        });

        return $user;
    }

    /**
     * @throws AuthorizationException
     */
    public function revokeAdmin(User $user): void
    {
        if ($user->isSuperAdmin()) {
            throw new AuthorizationException(__('admin.admins.cannot_revoke_superadmin'));
        }

        if (! $user->hasRole(RoleName::Admin)) {
            return;
        }

        DB::transaction(function () use ($user) {
            $user->removeRole(RoleName::Admin);
            $this->audit->log(AuditAction::UserAdminRevoked, $user);
        });
    }
}
