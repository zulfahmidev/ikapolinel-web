<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AlumniStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\ProfileResource;
use App\Models\AuditLog;
use App\Models\RecommendationRequest;
use App\Models\Role;
use App\Models\User;
use App\Services\AlumniVerificationService;
use DomainException;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Registered users, their full profiles, and manual alumni verification
 * (verify / reject / revoke, docs/DESIGN.md 4.7).
 */
class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::enum(AlumniStatus::class)],
        ]);
        $search = trim((string) ($filters['search'] ?? ''));
        $like = '%'.addcslashes($search, '%_\\').'%';
        $status = $filters['status'] ?? null;

        $users = User::query()
            ->with(['roles', 'profile', 'alumniProfile.studyProgram'])
            ->when($search !== '', fn (Builder $q) => $q->where(fn (Builder $q) => $q
                ->where('name', 'like', $like)
                ->orWhere('email', 'like', $like)
                ->orWhere('username', 'like', $like)))
            // "Belum terverifikasi" also covers users who never filled in PNL education.
            ->when($status === AlumniStatus::Unverified->value, fn (Builder $q) => $q->where(fn (Builder $q) => $q
                ->whereDoesntHave('alumniProfile')
                ->orWhereHas('alumniProfile', fn (Builder $q) => $q->where('status', $status))))
            ->when($status !== null && $status !== AlumniStatus::Unverified->value, fn (Builder $q) => $q
                ->whereHas('alumniProfile', fn (Builder $q) => $q->where('status', $status)))
            ->latest()
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'username' => $user->username,
                'photo_url' => $user->profilePhotoUrl(),
                'alumni_status' => $user->alumniProfile?->status->value ?? AlumniStatus::Unverified->value,
                'study_program' => $user->alumniProfile?->studyProgram->name,
                'entry_year' => $user->alumniProfile?->entry_year,
                'roles' => $user->roles->map(fn (Role $role) => $role->name->value)->values()->all(),
                'created_at' => $user->created_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'filters' => ['search' => $search, 'status' => $status],
            'statuses' => array_map(fn (AlumniStatus $s) => $s->value, AlumniStatus::cases()),
        ]);
    }

    public function show(Request $request, User $user): Response
    {
        $user->load(['roles', 'alumniProfile']);
        $alumni = $user->alumniProfile;

        // "Riwayat": audit entries about this account or its alumni profile.
        $history = AuditLog::query()
            ->with('actor:id,name')
            ->where(fn (Builder $q) => $q
                ->where(fn (Builder $q) => $q->where('subject_type', 'user')->where('subject_id', $user->id))
                ->when($alumni, fn (Builder $q) => $q->orWhere(fn (Builder $q) => $q
                    ->where('subject_type', 'alumni_profile')->where('subject_id', $alumni?->id))))
            ->latest('created_at')
            ->latest('id')
            ->limit(50)
            ->get()
            ->map(fn (AuditLog $log) => [
                'id' => $log->id,
                'action' => $log->action,
                'actor' => $log->actor?->name,
                'properties' => $log->properties,
                'created_at' => $log->created_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/users/show', [
            'profile' => ProfileResource::for($user, $request->user()),
            'account' => [
                'email' => $user->email,
                'email_verified_at' => $user->email_verified_at?->toIso8601String(),
                'roles' => $user->roles->map(fn (Role $role) => $role->name->value)->values()->all(),
                'created_at' => $user->created_at?->toIso8601String(),
                'submitted_at' => $alumni?->submitted_at?->toIso8601String(),
                'verified_at' => $alumni?->verified_at?->toIso8601String(),
                'verified_via' => $alumni?->verified_via,
            ],
            'history' => $history,
            'requests' => $alumni
                ? $alumni->currentRequests()->with('recommender')->get()
                    ->map(fn (RecommendationRequest $r) => AlumniApplicationController::request($r))->values()->all()
                : [],
            'actions' => [
                'can_verify' => $alumni !== null && $alumni->hasCompletePnlEducation()
                    && in_array($alumni->status, [AlumniStatus::Unverified, AlumniStatus::Pending, AlumniStatus::Rejected], true),
                'can_reject' => $alumni?->status === AlumniStatus::Pending,
                'can_revoke' => $alumni?->status === AlumniStatus::Verified,
            ],
        ]);
    }

    public function verify(Request $request, User $user, AlumniVerificationService $verification): RedirectResponse
    {
        return $this->act($request, fn (?string $note) => $verification->adminVerify($user, $note), 'alumni.admin.verified');
    }

    public function reject(Request $request, User $user, AlumniVerificationService $verification): RedirectResponse
    {
        return $this->act($request, function (?string $note) use ($user, $verification) {
            $user->alumniProfile ?? throw new DomainException(__('alumni.admin_errors.cannot_reject'));
            $verification->adminReject($user->alumniProfile, $note);
        }, 'alumni.admin.rejected');
    }

    public function revoke(Request $request, User $user, AlumniVerificationService $verification): RedirectResponse
    {
        return $this->act($request, function (?string $note) use ($user, $verification) {
            $user->alumniProfile ?? throw new DomainException(__('alumni.admin_errors.cannot_revoke'));
            $verification->revoke($user->alumniProfile, $note);
        }, 'alumni.admin.revoked');
    }

    /**
     * Runs an admin verification action with an optional note; rule
     * violations come back as an error flash.
     *
     * @param  callable(?string): void  $action
     */
    private function act(Request $request, callable $action, string $successKey): RedirectResponse
    {
        $data = $request->validate(['note' => ['nullable', 'string', 'max:500']]);

        try {
            $action($data['note'] ?? null);
        } catch (DomainException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', __($successKey));
    }
}
