<?php

namespace App\Support;

use App\Models\User;

/**
 * "Profil x% lengkap": seven equally weighted items (docs/DESIGN.md 4.5).
 */
class ProfileCompleteness
{
    public const ITEMS = ['photo', 'headline', 'city', 'about', 'pnl_education', 'work_experience', 'skills'];

    /**
     * @return array{percent: int, missing: list<string>}
     */
    public static function for(User $user): array
    {
        $profile = $user->profileOrCreate();

        $done = [
            'photo' => filled($profile->photo_path),
            'headline' => filled($profile->headline),
            'city' => filled($profile->city),
            'about' => filled($profile->about),
            'pnl_education' => $user->alumniProfile?->hasCompletePnlEducation() ?? false,
            'work_experience' => $user->workExperiences()->exists(),
            'skills' => ! empty($profile->skills),
        ];

        $missing = array_keys(array_filter($done, fn (bool $value) => ! $value));

        return [
            'percent' => (int) round((count(self::ITEMS) - count($missing)) / count(self::ITEMS) * 100),
            'missing' => $missing,
        ];
    }
}
