<?php

namespace App\Http\Controllers\Account;

use App\Enums\EmploymentType;
use App\Http\Controllers\Controller;
use App\Http\Resources\ProfileResource;
use App\Models\Event;
use App\Models\JobVacancy;
use App\Models\Major;
use App\Support\ProfileCompleteness;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * "Profil Saya": the user's home page (docs/DESIGN.md 3.5).
 */
class ProfileController extends Controller
{
    public function show(Request $request): Response
    {
        $user = $request->user();
        $user->profileOrCreate();
        $viewAs = $request->query('view_as') === 'alumni' ? 'alumni' : null;

        return Inertia::render('account/profile', [
            'profile' => ProfileResource::for($user, $user, previewAsAlumni: $viewAs !== null),
            'viewAs' => $viewAs,
            'completeness' => ProfileCompleteness::for($user),
            'upcomingEvents' => Event::query()->published()->upcoming()->with('communities:id,name,slug')->limit(3)->get()
                ->map(fn (Event $event) => $event->toCardArray()),
            'latestJobs' => JobVacancy::query()->open()->latest()->latest('id')->limit(3)->get()
                ->map(fn (JobVacancy $job) => $job->toCardArray()),
            'majors' => Major::query()->orderBy('name')->get(['id', 'name'])
                ->map(fn (Major $major) => ['value' => $major->id, 'label' => $major->name]),
            'employmentTypes' => array_map(fn (EmploymentType $type) => $type->value, EmploymentType::cases()),
        ]);
    }
}
