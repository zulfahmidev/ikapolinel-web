<?php

namespace App\Policies;

use App\Models\User;

/**
 * Who may open a user's profile (docs/DESIGN.md 4.5). Callers answer 404,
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

        // Task 7 adds: active recommenders may view the applicant's profile.
        return $viewer->isVerifiedAlumni() && $owner->isVerifiedAlumni();
    }
}
