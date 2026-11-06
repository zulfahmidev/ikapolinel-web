<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * A board position in a community's structure (docs/DESIGN.md 4.4),
 * nested under an optional parent position.
 *
 * @property int $id
 * @property int $community_id
 * @property int|null $parent_id
 * @property string $name
 * @property int $sort_order
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 * @property-read Community $community
 * @property-read CommunityPosition|null $parent
 */
#[Fillable(['community_id', 'parent_id', 'name', 'sort_order'])]
class CommunityPosition extends Model
{
    /**
     * @return BelongsTo<Community, $this>
     */
    public function community(): BelongsTo
    {
        return $this->belongsTo(Community::class);
    }

    /**
     * @return BelongsTo<CommunityPosition, $this>
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    /**
     * @return HasMany<CommunityPosition, $this>
     */
    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id');
    }

    /**
     * Members holding this position, in the order they were added.
     *
     * @return HasMany<CommunityPositionHolder, $this>
     */
    public function holders(): HasMany
    {
        return $this->hasMany(CommunityPositionHolder::class)->oldest('id');
    }
}
