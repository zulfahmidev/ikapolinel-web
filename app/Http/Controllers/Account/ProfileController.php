<?php

namespace App\Http\Controllers\Account;

use App\Enums\AlumniStatus;
use App\Enums\EmploymentType;
use App\Http\Controllers\Controller;
use App\Http\Resources\ProfileResource;
use App\Models\Event;
use App\Models\JobVacancy;
use App\Models\Major;
use App\Models\RecommendationRequest;
use App\Models\User;
use App\Services\AlumniVerificationService;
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
            'verification' => $viewAs === null ? $this->verification($user) : null,
            'pendingRecommendations' => $viewAs === null
                ? RecommendationRequest::query()
                    ->awaitingResponse()
                    ->where('recommender_id', $user->id)
                    ->with(['alumniProfile.user.profile', 'alumniProfile.major', 'alumniProfile.studyProgram'])
                    ->orderBy('expires_at')
                    ->limit(3)
                    ->get()
                    ->map(fn (RecommendationRequest $r) => RecommendationController::card($r))
                : [],
            'pendingRecommendationsCount' => $viewAs === null
                ? RecommendationRequest::query()->awaitingResponse()->where('recommender_id', $user->id)->count()
                : 0,
        ]);
    }

    /**
     * The applicant's verification card. Requests only carry a display
     * status: skipped, expired and cancelled all read "unavailable".
     *
     * @return array<string, mixed>
     */
    private function verification(User $user): array
    {
        $service = app(AlumniVerificationService::class);
        $alumni = $user->alumniProfile;
        $requests = $alumni && in_array($alumni->status, [AlumniStatus::Pending, AlumniStatus::Verified], true)
            ? $alumni->currentRequests()->with('recommender.profile')->get()
            : collect();
        $active = $requests->filter(fn (RecommendationRequest $r) => $r->displayStatus() !== 'unavailable')->count();

        return [
            'status' => $alumni ? $alumni->status->value : AlumniStatus::Unverified->value,
            'has_pnl_education' => $alumni?->hasCompletePnlEducation() ?? false,
            'can_apply' => $service->isEligible($user) && $alumni?->status !== AlumniStatus::Pending,
            'approved_count' => $alumni ? $service->approvedCount($alumni) : 0,
            'required' => $service->requiredRecommendations(),
            'minimum_emails' => $service->minimumEmails(),
            'max_active' => AlumniVerificationService::MAX_ACTIVE,
            // Replace "unavailable" recommenders (or top up after the threshold
            // rose) only while the active ones cannot reach the threshold.
            'can_add' => $alumni?->status === AlumniStatus::Pending
                && $active < $service->requiredRecommendations()
                && $active < AlumniVerificationService::MAX_ACTIVE
                && $requests->count() < AlumniVerificationService::MAX_TOTAL_REQUESTS,
            'slots_left' => min(AlumniVerificationService::MAX_ACTIVE - $active, AlumniVerificationService::MAX_TOTAL_REQUESTS - $requests->count()),
            'verified_at' => $alumni?->verified_at?->toIso8601String(),
            'contact_email' => config('mail.from.address'),
            'requests' => $alumni?->status === AlumniStatus::Pending
                ? $requests->map(fn (RecommendationRequest $r) => [
                    'id' => $r->id,
                    'recommender' => [
                        'name' => $r->recommender->name,
                        'email' => $r->recommender_email,
                        'avatar_url' => $r->recommender->profilePhotoUrl(),
                    ],
                    'display_status' => $r->displayStatus(),
                    'expires_at' => $r->expires_at->toIso8601String(),
                ])->values()->all()
                : [],
        ];
    }
}
