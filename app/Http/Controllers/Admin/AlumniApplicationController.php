<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AlumniStatus;
use App\Enums\RecommendationStatus;
use App\Http\Controllers\Controller;
use App\Models\AlumniProfile;
use App\Models\AuditLog;
use App\Models\RecommendationRequest;
use App\Services\AlumniVerificationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Pending applications with their recommendation history (Sheet detail).
 * Verify/reject actions live on Admin\UserController.
 */
class AlumniApplicationController extends Controller
{
    public function index(Request $request, AlumniVerificationService $verification): Response
    {
        $search = trim((string) $request->query('search', ''));
        $like = '%'.addcslashes($search, '%_\\').'%';
        $required = $verification->requiredRecommendations();

        $applications = AlumniProfile::query()
            ->where('status', AlumniStatus::Pending)
            ->with(['user.profile', 'major', 'studyProgram'])
            ->when($search !== '', fn (Builder $q) => $q->whereHas('user', fn (Builder $q) => $q
                ->where('name', 'like', $like)->orWhere('email', 'like', $like)))
            ->orderBy('submitted_at')
            ->orderBy('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (AlumniProfile $profile) => self::application($profile, $required, $verification));

        return Inertia::render('admin/alumni-applications/index', [
            'applications' => $applications,
            'filters' => ['search' => $search],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public static function application(AlumniProfile $profile, int $required, AlumniVerificationService $verification): array
    {
        $requests = $profile->currentRequests()->with('recommender')->get();

        return [
            'id' => $profile->id,
            'user' => [
                'id' => $profile->user->id,
                'name' => $profile->user->name,
                'email' => $profile->user->email,
                'username' => $profile->user->username,
                'photo_url' => $profile->user->profilePhotoUrl(),
            ],
            'major' => $profile->major->name,
            'study_program' => $profile->studyProgram->name,
            'level' => $profile->studyProgram->level->value,
            'entry_year' => $profile->entry_year,
            'graduation_year' => $profile->graduation_year,
            'nim' => $profile->nim,
            // NIM is not unique; a match with another alumnus is worth a look.
            'nim_duplicates' => $profile->nim
                ? AlumniProfile::query()->where('nim', $profile->nim)->whereKeyNot($profile->id)->count()
                : 0,
            'submitted_at' => $profile->submitted_at?->toIso8601String(),
            'approved_count' => $verification->approvedCount($profile),
            'required' => $required,
            'requests' => $requests->map(fn (RecommendationRequest $r) => self::request($r))->values()->all(),
            'history' => AuditLog::query()
                ->with('actor:id,name')
                ->where('subject_type', 'alumni_profile')
                ->where('subject_id', $profile->id)
                ->latest('created_at')
                ->latest('id')
                ->limit(20)
                ->get()
                ->map(fn (AuditLog $log) => [
                    'id' => $log->id,
                    'action' => $log->action,
                    'actor' => $log->actor?->name,
                    'properties' => $log->properties,
                    'created_at' => $log->created_at?->toIso8601String(),
                ])->all(),
        ];
    }

    /**
     * Admin view: the raw status, overdue pending shown as expired.
     *
     * @return array<string, mixed>
     */
    public static function request(RecommendationRequest $request): array
    {
        $status = $request->status === RecommendationStatus::Pending && ! $request->expires_at->isFuture()
            ? RecommendationStatus::Expired
            : $request->status;

        return [
            'id' => $request->id,
            'status' => $status->value,
            'recommender' => [
                'id' => $request->recommender->id,
                'name' => $request->recommender->name,
                'email' => $request->recommender_email,
            ],
            'responded_at' => $request->responded_at?->toIso8601String(),
            'expires_at' => $request->expires_at->toIso8601String(),
        ];
    }
}
