<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * An active member placed in a community position. Removed together with
 * the membership row (docs/DESIGN.md 4.4).
 *
 * @property int $id
 * @property int $community_position_id
 * @property int $community_member_id
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 * @property-read CommunityPosition $position
 * @property-read CommunityMember $member
 */
#[Fillable(['community_position_id', 'community_member_id'])]
class CommunityPositionHolder extends Model
{
    /**
     * @return BelongsTo<CommunityPosition, $this>
     */
    public function position(): BelongsTo
    {
        return $this->belongsTo(CommunityPosition::class, 'community_position_id');
    }

    /**
     * @return BelongsTo<CommunityMember, $this>
     */
    public function member(): BelongsTo
    {
        return $this->belongsTo(CommunityMember::class, 'community_member_id');
    }
}
