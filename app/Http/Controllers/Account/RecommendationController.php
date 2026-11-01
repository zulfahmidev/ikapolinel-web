<?php

namespace App\Http\Controllers\Account;

use App\Enums\RecommendationStatus;
use App\Http\Controllers\Controller;
use App\Models\RecommendationRequest;
use App\Services\AlumniVerificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The recommender's side: `/recommendations` with "Rekomendasikan" / "Lewati".
 * There is no reject button (docs/DESIGN.md 4.7).
 */
class RecommendationController extends Controller
{
    public function __construct(private AlumniVerificationService $verification) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $tab = $request->query('tab') === 'history' ? 'history' : 'pending';
        $mine = RecommendationRequest::query()->where('recommender_id', $user->id);

        $requests = (clone $mine)
            ->when($tab === 'pending', fn ($q) => $q->awaitingResponse()->orderBy('expires_at'))
            ->when($tab === 'history', fn ($q) => $q
                ->where(fn ($q) => $q->where('status', '!=', RecommendationStatus::Pending)->orWhere('expires_at', '<=', now()))
                ->latest('updated_at'))
            ->with(['alumniProfile.user.profile', 'alumniProfile.major', 'alumniProfile.studyProgram'])
            ->limit(100)
            ->get()
            ->map(fn (RecommendationRequest $r) => self::card($r));

        return Inertia::render('account/recommendations', [
            'tab' => $tab,
            'requests' => $requests,
            'pendingCount' => (clone $mine)->awaitingResponse()->count(),
        ]);
    }

    public function approve(Request $request, RecommendationRequest $recommendationRequest): RedirectResponse
    {
        $name = $recommendationRequest->alumniProfile->user->name;
        $this->verification->approve($recommendationRequest, $request->user());

        return back()->with('success', __('alumni.recommendation.approved', ['name' => $name]));
    }

    public function skip(Request $request, RecommendationRequest $recommendationRequest): RedirectResponse
    {
        $this->verification->skip($recommendationRequest, $request->user());

        return back()->with('success', __('alumni.recommendation.skipped'));
    }

    /**
     * The recommender's view of a request (their own decision, raw status).
     *
     * @return array<string, mixed>
     */
    public static function card(RecommendationRequest $request): array
    {
        $alumni = $request->alumniProfile;
        $applicant = $alumni->user;
        $status = $request->status === RecommendationStatus::Pending && ! $request->expires_at->isFuture()
            ? RecommendationStatus::Expired
            : $request->status;

        return [
            'id' => $request->id,
            'status' => $status->value,
            'expires_at' => $request->expires_at->toIso8601String(),
            'responded_at' => $request->responded_at?->toIso8601String(),
            'applicant' => [
                'name' => $applicant->name,
                'username' => $applicant->username,
                'photo_url' => $applicant->profilePhotoUrl(),
                'headline' => $applicant->profile?->headline,
                'major' => $alumni->major->name,
                'study_program' => $alumni->studyProgram->name,
                'level' => $alumni->studyProgram->level->value,
                'entry_year' => $alumni->entry_year,
                'graduation_year' => $alumni->graduation_year,
                'nim' => $alumni->nim,
            ],
        ];
    }
}
