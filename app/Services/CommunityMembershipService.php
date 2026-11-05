<?php

namespace App\Services;

use App\Enums\CommunityJoinMode;
use App\Enums\CommunityMemberRole;
use App\Enums\CommunityMemberStatus;
use App\Models\Community;
use App\Models\CommunityMember;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;

/**
 * Community membership changes (docs/DESIGN.md 4.4). Leaving, rejecting and
 * removing delete the row, so the user can join again later.
 */
class CommunityMembershipService
{
    /**
     * Join or apply, depending on the join mode. Returns the existing row on a
     * repeated request.
     */
    public function join(Community $community, User $user): CommunityMember
    {
        try {
            return $community->members()->firstOrCreate(
                ['user_id' => $user->id],
                [
                    'role' => CommunityMemberRole::Member,
                    'status' => $community->join_mode === CommunityJoinMode::Approval
                        ? CommunityMemberStatus::Pending
                        : CommunityMemberStatus::Active,
                ],
            );
        } catch (UniqueConstraintViolationException) {
            // A parallel request created the row first.
            return $community->members()->where('user_id', $user->id)->firstOrFail();
        }
    }

    /**
     * Leave the community, or cancel a pending application.
     */
    public function leave(Community $community, User $user): void
    {
        $community->members()->where('user_id', $user->id)->delete();
    }

    /**
     * Remove a member (an admin may remove themselves).
     */
    public function remove(CommunityMember $member): void
    {
        $member->delete();
    }
}
