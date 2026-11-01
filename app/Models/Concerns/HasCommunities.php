<?php

namespace App\Models\Concerns;

use App\Models\Community;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphToMany;

/**
 * Posts (news, events) linked to communities through `community_posts`
 * (docs/DESIGN.md 5.2). `post_id` has no foreign key, so links are removed
 * here when the post is force deleted; a soft delete keeps them.
 *
 * @mixin Model
 */
trait HasCommunities
{
    public static function bootHasCommunities(): void
    {
        static::forceDeleting(function (Model $model) {
            /** @var Model&self $model */
            $model->communities()->detach();
        });
    }

    /**
     * Linked communities; soft-deleted communities are left out.
     *
     * @return MorphToMany<Community, $this>
     */
    public function communities(): MorphToMany
    {
        return $this->morphToMany(Community::class, 'post', 'community_posts');
    }

    /**
     * Replace the linked communities with the given ids.
     *
     * @param  array<int, int|string>  $communityIds
     */
    public function syncCommunities(array $communityIds): void
    {
        $this->communities()->sync(array_values(array_unique(array_map('intval', $communityIds))));
        $this->unsetRelation('communities');
    }
}
