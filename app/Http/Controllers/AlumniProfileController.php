<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProfileResource;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * `/alumni/{username}`: another user's profile, read-only.
 */
class AlumniProfileController extends Controller
{
    public function show(Request $request, User $user): Response
    {
        // 404, not 403: whether the account exists must not leak.
        abort_unless(Gate::allows('view', $user), 404);

        $viewer = $request->user();
        $alumni = $user->alumniProfile;

        // Sidebar: other verified alumni of the same study program and intake.
        $related = $alumni && $viewer->isVerifiedAlumni()
            ? User::query()
                ->whereKeyNot($user->id)
                ->whereHas('alumniProfile', fn (Builder $q) => $q->verified()
                    ->where('study_program_id', $alumni->study_program_id)
                    ->where('entry_year', $alumni->entry_year))
                ->whereDoesntHave('profile', fn (Builder $q) => $q->where('show_in_directory', false))
                ->with('profile')
                ->inRandomOrder()
                ->limit(4)
                ->get()
                ->map(fn (User $other) => [
                    'username' => $other->username,
                    'name' => $other->name,
                    'photo_url' => $other->profilePhotoUrl(),
                    'headline' => $other->profile?->headline,
                ])
            : [];

        return Inertia::render('alumni/show', [
            'profile' => ProfileResource::for($user, $viewer),
            'related' => $related,
            'isOwn' => $viewer->is($user),
        ]);
    }
}
