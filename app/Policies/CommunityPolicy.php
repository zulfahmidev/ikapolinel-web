<?php

namespace App\Policies;

use App\Enums\CommunityPostOrigin;
use App\Models\Community;
use App\Models\CommunityMember;
use App\Models\Event;
use App\Models\News;
use App\Models\User;

/**
 * Per-community access (docs/DESIGN.md 4.4). Site admins manage communities
 * through the admin panel, so they get no inline rights here.
 */
class CommunityPolicy
{
    public function join(User $user, Community $community): bool
    {
        return $user->isVerifiedAlumni() && $community->membershipOf($user) === null;
    }

    public function leave(User $user, Community $community): bool
    {
        return $community->membershipOf($user) !== null;
    }

    public function manage(User $user, Community $community): bool
    {
        return $community->isAdminedBy($user);
    }

    public function managePost(User $user, Community $community, News|Event $post): bool
    {
        return $this->manage($user, $community) && $post->originIn($community) === CommunityPostOrigin::Community;
    }

    public function unlinkPost(User $user, Community $community, News|Event $post): bool
    {
        return $this->manage($user, $community) && $post->originIn($community) === CommunityPostOrigin::Site;
    }

    public function removeMember(User $user, Community $community, CommunityMember $member): bool
    {
        return $this->manage($user, $community) && $member->community_id === $community->id;
    }
}
