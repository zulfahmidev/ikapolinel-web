<?php

namespace App\Models;

use App\Enums\RoleName;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property RoleName $name
 * @property string $label
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'label'])]
class Role extends Model
{
    protected function casts(): array
    {
        return [
            'name' => RoleName::class,
        ];
    }

    /**
     * Find a role row by name, creating it when the seeder has not run yet.
     */
    public static function findOrCreate(RoleName $name): self
    {
        return static::query()->firstOrCreate(
            ['name' => $name->value],
            ['label' => $name === RoleName::SuperAdmin ? 'Superadmin' : 'Admin'],
        );
    }

    /**
     * @return BelongsToMany<User, $this>
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withPivot('assigned_by', 'created_at');
    }
}
