<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

/**
 * Fills `slug` on create from the column named by slugSource() (or cleans the
 * slug the admin typed) and keeps it unique with -2, -3, … suffixes, counting
 * soft-deleted rows too. Changing the title later never changes the slug; a
 * slug the admin edits is made unique the same way.
 *
 * @mixin Model
 */
trait HasSlug
{
    public static function bootHasSlug(): void
    {
        static::creating(function (Model $model) {
            /** @var Model&self $model */
            $model->slug = $model->uniqueSlug($model->slug ?: (string) $model->getAttribute($model->slugSource()));
        });

        static::updating(function (Model $model) {
            /** @var Model&self $model */
            if ($model->isDirty('slug')) {
                $model->slug = $model->uniqueSlug($model->slug ?: (string) $model->getAttribute($model->slugSource()));
            }
        });
    }

    /**
     * Column the slug is built from.
     */
    public function slugSource(): string
    {
        return 'title';
    }

    protected function uniqueSlug(string $value): string
    {
        $base = Str::limit(Str::slug($value), 180, '');
        $base = rtrim($base, '-') ?: Str::lower(Str::random(8));

        $taken = $this->slugQuery()
            ->where(fn ($q) => $q->where('slug', $base)->orWhere('slug', 'like', addcslashes($base, '%_\\').'-%'))
            ->when($this->exists, fn ($q) => $q->whereKeyNot($this->getKey()))
            ->pluck('slug')
            ->all();

        if (! in_array($base, $taken, true)) {
            return $base;
        }

        $suffix = 2;
        while (in_array("{$base}-{$suffix}", $taken, true)) {
            $suffix++;
        }

        return "{$base}-{$suffix}";
    }

    /**
     * @return Builder<static>
     */
    protected function slugQuery()
    {
        $query = static::query();

        return in_array(SoftDeletes::class, class_uses_recursive(static::class), true)
            ? $query->withoutGlobalScopes()
            : $query;
    }
}
