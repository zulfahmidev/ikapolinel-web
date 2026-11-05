<?php

namespace App\Models;

use App\Enums\CommunityMemberRole;
use App\Enums\CommunityMemberStatus;
use Carbon\CarbonImmutable;
use Database\Factories\CommunityMemberFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A user's membership of a community. The admin role counts only while the
 * row is active (docs/DESIGN.md 4.4).
 *
 * @property int $id
 * @property int $community_id
 * @property int $user_id
 * @property CommunityMemberRole $role
 * @property CommunityMemberStatus $status
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 * @property-read Community $community
 * @property-read User $user
 */
#[Fillable(['community_id', 'user_id', 'role', 'status'])]
class CommunityMember extends Model
{
    /** @use HasFactory<CommunityMemberFactory> */
    use HasFactory;

    protected $attributes = [
        'role' => 'member',
        'status' => 'active',
    ];

    protected function casts(): array
    {
        return [
            'role' => CommunityMemberRole::class,
            'status' => CommunityMemberStatus::class,
        ];
    }

    /**
     * @param  Builder<CommunityMember>  $query
     */
    public function scopeActive(Builder $query): void
    {
        $query->where('status', CommunityMemberStatus::Active);
    }

    /**
     * @param  Builder<CommunityMember>  $query
     */
    public function scopePending(Builder $query): void
    {
        $query->where('status', CommunityMemberStatus::Pending);
    }

    /**
     * Active admins only.
     *
     * @param  Builder<CommunityMember>  $query
     */
    public function scopeAdmins(Builder $query): void
    {
        $query->active()->where('role', CommunityMemberRole::Admin);
    }

    public function isActive(): bool
    {
        return $this->status === CommunityMemberStatus::Active;
    }

    public function isAdmin(): bool
    {
        return $this->isActive() && $this->role === CommunityMemberRole::Admin;
    }

    /**
     * @return BelongsTo<Community, $this>
     */
    public function community(): BelongsTo
    {
        return $this->belongsTo(Community::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
