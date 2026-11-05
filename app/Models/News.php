<?php

namespace App\Models;

use App\Enums\PublishStatus;
use App\Models\Concerns\HasCommunities;
use App\Models\Concerns\HasSlug;
use App\Services\ImageUploadService;
use Carbon\CarbonImmutable;
use Database\Factories\NewsFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property int $id
 * @property string $title
 * @property string $slug
 * @property string $excerpt
 * @property string $content
 * @property string|null $cover_path
 * @property int|null $news_category_id
 * @property int $author_id
 * @property PublishStatus $status
 * @property CarbonImmutable|null $published_at
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 * @property CarbonImmutable|null $deleted_at
 * @property-read NewsCategory|null $category
 * @property-read User $author
 */
#[Fillable(['title', 'slug', 'excerpt', 'content', 'cover_path', 'news_category_id', 'author_id', 'status', 'published_at'])]
class News extends Model
{
    /** @use HasFactory<NewsFactory> */
    use HasCommunities, HasFactory, HasSlug, SoftDeletes;

    protected $attributes = [
        'status' => 'draft',
    ];

    protected function casts(): array
    {
        return [
            'status' => PublishStatus::class,
            'published_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        // Publishing without a date publishes now.
        static::saving(function (News $news) {
            if ($news->status === PublishStatus::Published && $news->published_at === null) {
                $news->published_at = now();
            }
        });
    }

    /**
     * Visible to the public: published and the publish date has passed.
     *
     * @param  Builder<News>  $query
     */
    public function scopePublished(Builder $query): void
    {
        $query->where('status', PublishStatus::Published)->where('published_at', '<=', now());
    }

    public function isPublished(): bool
    {
        return $this->status === PublishStatus::Published
            && $this->published_at !== null
            && $this->published_at->lte(now());
    }

    /**
     * @return BelongsTo<NewsCategory, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(NewsCategory::class, 'news_category_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function coverUrl(): ?string
    {
        return app(ImageUploadService::class)->url($this->cover_path);
    }

    /**
     * Public card shape used by <NewsCard>; needs `category` loaded.
     *
     * @return array<string, mixed>
     */
    public function toCardArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'excerpt' => $this->excerpt,
            'cover_url' => $this->coverUrl(),
            'published_at' => $this->published_at?->toIso8601String(),
            'category' => $this->category ? ['name' => $this->category->name, 'slug' => $this->category->slug] : null,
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
