<?php

namespace App\Models\Concerns;

use App\Enums\CommunityPostOrigin;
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
        return $this->morphToMany(Community::class, 'post', 'community_posts')->withPivot('origin');
    }

    /**
     * Link the post to one community with the given origin. An existing
     * link to that community gets its origin overwritten, so only call this
     * for links the caller owns (e.g. a post just made in the community).
     */
    public function linkToCommunity(Community $community, CommunityPostOrigin $origin): void
    {
        $this->communities()->syncWithoutDetaching([$community->id => ['origin' => $origin->value]]);
        $this->unsetRelation('communities');
    }

    /**
     * Origin of the link to the community, or null when not linked.
     */
    public function originIn(Community $community): ?CommunityPostOrigin
    {
        $origin = $this->communities()->whereKey($community->id)->value('community_posts.origin');

        return $origin === null ? null : CommunityPostOrigin::from($origin);
    }

    /**
     * Replace the linked communities with the given ids. New links get the
     * `site` origin (column default); existing links keep theirs.
     *
     * @param  array<int, int|string>  $communityIds
     */
    public function syncCommunities(array $communityIds): void
    {
        $this->communities()->sync(array_values(array_unique(array_map('intval', $communityIds))));
        $this->unsetRelation('communities');
    }
}
