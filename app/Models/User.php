<?php

namespace App\Models;

use App\Enums\RoleName;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Collection<int, Role> $roles
 */
#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail, PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /**
     * Special roles only (admin, superadmin); regular users have no rows.
     *
     * @return BelongsToMany<Role, $this>
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class)->withPivot('assigned_by', 'created_at');
    }

    public function hasRole(RoleName|string ...$roles): bool
    {
        $names = array_map(fn (RoleName|string $role) => $role instanceof RoleName ? $role->value : $role, $roles);

        return $this->roles->contains(fn (Role $role) => in_array($role->name->value, $names, true));
    }

    /**
     * Admin panel access: the admin role or the superadmin role.
     */
    public function isAdmin(): bool
    {
        return $this->hasRole(RoleName::Admin, RoleName::SuperAdmin);
    }

    public function isSuperAdmin(): bool
    {
        return $this->hasRole(RoleName::SuperAdmin);
    }

    /**
     * Attach a role and keep the loaded relation in sync.
     */
    public function assignRole(RoleName $name, ?User $assignedBy = null): void
    {
        $this->roles()->syncWithoutDetaching([
            Role::findOrCreate($name)->id => ['assigned_by' => $assignedBy?->id, 'created_at' => now()],
        ]);

        $this->unsetRelation('roles');
    }

    public function removeRole(RoleName $name): void
    {
        $role = Role::query()->where('name', $name->value)->first();

        if ($role) {
            $this->roles()->detach($role->id);
        }

        $this->unsetRelation('roles');
    }
}
