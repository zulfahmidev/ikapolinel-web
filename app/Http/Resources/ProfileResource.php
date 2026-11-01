<?php

namespace App\Http\Resources;

use App\Models\Education;
use App\Models\User;
use App\Models\WorkExperience;
use App\Policies\ProfilePolicy;

/**
 * Profile data filtered on the server for the viewer (docs/DESIGN.md 4.6, 8).
 * Fields a viewer may not see are left out entirely, never sent and hidden.
 *
 * - owner / admin: everything (unless the owner previews as another alumnus)
 * - other verified alumni: no NIM, birth date, gender or privacy settings;
 *   email only with `show_email`, phone only with `show_phone`
 *
 * - active recommenders: like other alumni, plus NIM (to recognise the applicant)
 */
class ProfileResource
{
    /**
     * @return array<string, mixed>
     */
    public static function for(User $owner, ?User $viewer, bool $previewAsAlumni = false): array
    {
        $owner->loadMissing(['profile', 'alumniProfile.major', 'alumniProfile.studyProgram', 'workExperiences', 'educations']);

        $profile = $owner->profileOrCreate();
        $alumni = $owner->alumniProfile;
        $full = ! $previewAsAlumni && $viewer !== null && ($viewer->is($owner) || $viewer->isAdmin());
        $showEmail = $full || $profile->show_email;
        $showPhone = $full || $profile->show_phone;

        $data = [
            'id' => $owner->id,
            'username' => $owner->username,
            'name' => $owner->name,
            'photo_url' => $profile->photoUrl(),
            'cover_url' => $profile->coverUrl(),
            'headline' => $profile->headline,
            'city' => $profile->city,
            'province' => $profile->province,
            'about' => $profile->about,
            'linkedin_url' => $profile->linkedin_url,
            'website_url' => $profile->website_url,
            'social_links' => (object) ($profile->social_links ?? []),
            'skills' => $profile->skills ?? [],
            'is_verified_alumni' => $owner->isVerifiedAlumni(),
            'pnl_education' => $alumni ? [
                'major_id' => $alumni->major_id,
                'major' => $alumni->major->name,
                'study_program_id' => $alumni->study_program_id,
                'study_program' => $alumni->studyProgram->name,
                'level' => $alumni->studyProgram->level->value,
                'entry_year' => $alumni->entry_year,
                'graduation_year' => $alumni->graduation_year,
            ] : null,
            'work_experiences' => $owner->workExperiences->map(fn (WorkExperience $e) => [
                'id' => $e->id,
                'title' => $e->title,
                'company' => $e->company,
                'employment_type' => $e->employment_type?->value,
                'location' => $e->location,
                'start_date' => $e->start_date->format('Y-m'),
                'end_date' => $e->end_date?->format('Y-m'),
                'is_current' => $e->is_current,
                'description' => $e->description,
            ])->values()->all(),
            'educations' => $owner->educations->map(fn (Education $e) => [
                'id' => $e->id,
                'institution' => $e->institution,
                'degree' => $e->degree,
                'field_of_study' => $e->field_of_study,
                'start_year' => $e->start_year,
                'end_year' => $e->end_year,
            ])->values()->all(),
        ];

        if ($showEmail) {
            $data['email'] = $owner->email;
        }

        if ($showPhone && filled($profile->phone)) {
            $data['phone'] = $profile->phone;
        }

        if (! $full && ! $previewAsAlumni && $viewer !== null && ProfilePolicy::isActiveRecommender($viewer, $owner)) {
            $data['nim'] = $alumni?->nim;
        }

        if ($full) {
            $data['nim'] = $alumni?->nim;
            $data['birth_date'] = $profile->birth_date?->toDateString();
            $data['gender'] = $profile->gender?->value;
            $data['phone'] = $profile->phone;
            $data['alumni_status'] = $alumni?->status->value;
            $data['visibility'] = [
                'show_email' => $profile->show_email,
                'show_phone' => $profile->show_phone,
                'show_in_directory' => $profile->show_in_directory,
            ];
        }

        return $data;
    }
}
