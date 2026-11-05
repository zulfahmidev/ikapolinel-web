<?php

namespace App\Models;

use App\Enums\LocationType;
use App\Enums\PublishStatus;
use App\Models\Concerns\HasCommunities;
use App\Models\Concerns\HasSlug;
use App\Services\ImageUploadService;
use Carbon\CarbonImmutable;
use Database\Factories\EventFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Alumni event (docs/DESIGN.md 4.2). An event counts as upcoming until it
 * ends, so one that is in progress stays under "Akan Datang".
 *
 * @property int $id
 * @property string $title
 * @property string $slug
 * @property string $description
 * @property string|null $cover_path
 * @property CarbonImmutable $starts_at
 * @property CarbonImmutable $ends_at
 * @property LocationType $location_type
 * @property string|null $location_name
 * @property string|null $location_address
 * @property string|null $online_url
 * @property string|null $registration_url
 * @property PublishStatus $status
 * @property int $created_by
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 * @property CarbonImmutable|null $deleted_at
 */
#[Fillable(['title', 'slug', 'description', 'cover_path', 'starts_at', 'ends_at', 'location_type', 'location_name', 'location_address', 'online_url', 'registration_url', 'status', 'created_by'])]
class Event extends Model
{
    /** @use HasFactory<EventFactory> */
    use HasCommunities, HasFactory, HasSlug, SoftDeletes;

    protected $attributes = [
        'status' => 'draft',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'location_type' => LocationType::class,
            'status' => PublishStatus::class,
        ];
    }

    /**
     * @param  Builder<Event>  $query
     */
    public function scopePublished(Builder $query): void
    {
        $query->where('status', PublishStatus::Published);
    }

    /**
     * Not yet ended (includes events in progress), soonest first.
     *
     * @param  Builder<Event>  $query
     */
    public function scopeUpcoming(Builder $query): void
    {
        $query->where('ends_at', '>=', now())->orderBy('starts_at')->orderBy('events.id');
    }

    /**
     * Started and not yet ended, soonest start first.
     *
     * @param  Builder<Event>  $query
     */
    public function scopeOngoing(Builder $query): void
    {
        $now = now();
        $query->where('starts_at', '<=', $now)->where('ends_at', '>=', $now)->orderBy('starts_at')->orderBy('events.id');
    }

    /**
     * Already ended, most recent first.
     *
     * @param  Builder<Event>  $query
     */
    public function scopePast(Builder $query): void
    {
        $query->where('ends_at', '<', now())->orderByDesc('starts_at')->orderByDesc('events.id');
    }

    /**
     * Upcoming events (soonest first) followed by past ones (latest first).
     *
     * @param  Builder<Event>  $query
     */
    public function scopeUpcomingThenPast(Builder $query): void
    {
        $now = now();
        $query->orderByRaw('ends_at < ?', [$now])
            ->orderByRaw('CASE WHEN ends_at >= ? THEN starts_at END ASC', [$now])
            ->orderByRaw('CASE WHEN ends_at < ? THEN starts_at END DESC', [$now])
            ->orderBy('events.id');
    }

    public function isPublished(): bool
    {
        return $this->status === PublishStatus::Published;
    }

    public function hasEnded(): bool
    {
        return $this->ends_at->lt(now());
    }

    public function coverUrl(): ?string
    {
        return app(ImageUploadService::class)->url($this->cover_path);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Public card shape used by <EventCard>.
     *
     * @return array<string, mixed>
     */
    public function toCardArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'cover_url' => $this->coverUrl(),
            'starts_at' => $this->starts_at->toIso8601String(),
            'ends_at' => $this->ends_at->toIso8601String(),
            'has_ended' => $this->hasEnded(),
            'location_type' => $this->location_type->value,
            'location_name' => $this->location_name,
        ];
    }

    /**
     * Linked communities as {name, slug} links (detail page only).
     *
     * @return list<array{name: string, slug: string}>
     */
    public function communityLinks(): array
    {
        return array_values($this->communities->map(fn (Community $c) => ['name' => $c->name, 'slug' => $c->slug])->all());
    }
}
