<?php

namespace App\Models;

use App\Enums\CommunityJoinMode;
use App\Models\Concerns\HasSlug;
use App\Services\ImageUploadService;
use Carbon\CarbonImmutable;
use Database\Factories\CommunityFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Alumni community (docs/DESIGN.md 4.3). No draft status: a saved community
 * is public. Its news and events are linked through `community_posts`.
 *
 * @property int $id
 * @property string $name
 * @property string|null $tagline
 * @property string $slug
 * @property int|null $community_category_id
 * @property string|null $profile_photo_path
 * @property string|null $cover_path
 * @property string $summary
 * @property string|null $contact_email
 * @property string|null $contact_phone
 * @property array<string, string>|null $social_links
 * @property CommunityJoinMode $join_mode
 * @property int $created_by
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 * @property CarbonImmutable|null $deleted_at
 * @property-read CommunityCategory|null $category
 */
#[Fillable(['name', 'tagline', 'slug', 'community_category_id', 'profile_photo_path', 'cover_path', 'summary', 'contact_email', 'contact_phone', 'social_links', 'join_mode', 'created_by'])]
class Community extends Model
{
    /** @use HasFactory<CommunityFactory> */
    use HasFactory, HasSlug, SoftDeletes;

    protected $attributes = [
        'join_mode' => 'open',
    ];

    protected function casts(): array
    {
        return [
            'social_links' => 'array',
            'join_mode' => CommunityJoinMode::class,
        ];
    }

    public function slugSource(): string
    {
        return 'name';
    }

    /**
     * @return MorphToMany<News, $this>
     */
    public function news(): MorphToMany
    {
        return $this->morphedByMany(News::class, 'post', 'community_posts')->withPivot('origin');
    }

    /**
     * @return MorphToMany<Event, $this>
     */
    public function events(): MorphToMany
    {
        return $this->morphedByMany(Event::class, 'post', 'community_posts')->withPivot('origin');
    }

    /**
     * Membership rows, pending ones included.
     *
     * @return HasMany<CommunityMember, $this>
     */
    public function members(): HasMany
    {
        return $this->hasMany(CommunityMember::class);
    }

    /**
     * Board positions, all levels (docs/DESIGN.md 4.4).
     *
     * @return HasMany<CommunityPosition, $this>
     */
    public function positions(): HasMany
    {
        return $this->hasMany(CommunityPosition::class);
    }

    public function membershipOf(?User $user): ?CommunityMember
    {
        return $user === null ? null : $this->members()->where('user_id', $user->id)->first();
    }

    /**
     * Only an active row with the admin role counts.
     */
    public function isAdminedBy(?User $user): bool
    {
        return $user !== null && $this->members()->admins()->where('user_id', $user->id)->exists();
    }

    /**
     * @return BelongsTo<CommunityCategory, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(CommunityCategory::class, 'community_category_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function profilePhotoUrl(): ?string
    {
        return app(ImageUploadService::class)->url($this->profile_photo_path);
    }

    public function coverUrl(): ?string
    {
        return app(ImageUploadService::class)->url($this->cover_path);
    }

    /**
     * Public card shape used by <CommunityCard>. Eager load `category` first.
     *
     * @return array<string, mixed>
     */
    public function toCardArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'tagline' => $this->tagline,
            'summary' => $this->summary,
            'profile_photo_url' => $this->profilePhotoUrl(),
            'cover_url' => $this->coverUrl(),
            'category' => $this->category ? ['name' => $this->category->name, 'slug' => $this->category->slug] : null,
        ];
    }
}
