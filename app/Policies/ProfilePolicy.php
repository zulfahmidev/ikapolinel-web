<?php

namespace App\Policies;

use App\Enums\AlumniStatus;
use App\Models\RecommendationRequest;
use App\Models\User;

/**
 * Who may open a user's profile (docs/DESIGN.md 4.5): the owner, admins,
 * verified alumni (for verified owners) and active recommenders. Callers answer 404,
 * not 403, when this denies, so account existence does not leak.
 */
class ProfilePolicy
{
    public function view(?User $viewer, User $owner): bool
    {
        if ($viewer === null) {
            return false;
        }

        if ($viewer->is($owner) || $viewer->isAdmin()) {
            return true;
        }

        if ($viewer->isVerifiedAlumni() && $owner->isVerifiedAlumni()) {
            return true;
        }

        return self::isActiveRecommender($viewer, $owner);
    }

    /**
     * `$viewer` has a request from `$owner` still waiting for an answer, so
     * may look at the (possibly unverified) applicant's profile.
     */
    public static function isActiveRecommender(User $viewer, User $owner): bool
    {
        return $viewer->isVerifiedAlumni()
            && RecommendationRequest::query()
                ->awaitingResponse()
                ->where('recommender_id', $viewer->id)
                ->whereHas('alumniProfile', fn ($q) => $q->where('user_id', $owner->id)->where('status', AlumniStatus::Pending))
                ->exists();
    }
}
