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
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $name
 * @property string $username
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property bool $must_change_password
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Collection<int, Role> $roles
 * @property-read Profile|null $profile
 * @property-read AlumniProfile|null $alumniProfile
 * @property-read Collection<int, WorkExperience> $workExperiences
 * @property-read Collection<int, Education> $educations
 */
#[Fillable(['name', 'username', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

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
            'must_change_password' => 'boolean',
        ];
    }

    /** Longest username, also the `users.username` column size. */
    public const USERNAME_MAX = 30;

    protected static function booted(): void
    {
        static::creating(function (User $user) {
            if (blank($user->username)) {
                $user->username = static::uniqueUsername($user->name);
            }
        });
    }

    /**
     * `budi-santoso`, then `budi-santoso-2`, … for the profile URL.
     */
    public static function uniqueUsername(string $name): string
    {
        $base = rtrim(Str::limit(Str::slug($name), self::USERNAME_MAX - 6, ''), '-');
        $base = strlen($base) >= 3 ? $base : 'alumni-'.Str::lower(Str::random(5));

        $taken = static::query()
            ->where('username', $base)
            ->orWhere('username', 'like', addcslashes($base, '%_\\').'-%')
            ->pluck('username')
            ->all();

        $username = $base;
        for ($i = 2; in_array($username, $taken, true); $i++) {
            $username = "{$base}-{$i}";
        }

        return $username;
    }

    /**
     * @return HasOne<Profile, $this>
     */
    public function profile(): HasOne
    {
        return $this->hasOne(Profile::class);
    }

    /**
     * The profile row, created with defaults the first time it is needed.
     */
    public function profileOrCreate(): Profile
    {
        if ($this->profile === null) {
            $this->setRelation('profile', $this->profile()->firstOrCreate());
        }

        /** @var Profile */
        return $this->profile;
    }

    /**
     * Newest first: current positions, then by start date.
     *
     * @return HasMany<WorkExperience, $this>
     */
    public function workExperiences(): HasMany
    {
        return $this->hasMany(WorkExperience::class)
            ->orderByDesc('is_current')
            ->orderByDesc('start_date')
            ->orderByDesc('id');
    }

    /**
     * @return HasMany<Education, $this>
     */
    public function educations(): HasMany
    {
        return $this->hasMany(Education::class)
            ->orderByRaw('end_year IS NULL DESC')
            ->orderByDesc('end_year')
            ->orderByDesc('start_year')
            ->orderByDesc('id');
    }

    /**
     * @return HasOne<AlumniProfile, $this>
     */
    public function alumniProfile(): HasOne
    {
        return $this->hasOne(AlumniProfile::class);
    }

    /**
     * Alumni status comes from `alumni_profiles.status`, never from a role.
     */
    public function isVerifiedAlumni(): bool
    {
        return $this->alumniProfile?->isVerified() ?? false;
    }

    public function profilePhotoUrl(): ?string
    {
        return $this->profile?->photoUrl();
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
