<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AlumniStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\ProfileResource;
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

    public function verify(User $user, AlumniVerificationService $verification): RedirectResponse
    {
        return $this->act(fn () => $verification->adminVerify($user), 'Pengguna berhasil diverifikasi sebagai alumni.');
    }

    public function reject(User $user, AlumniVerificationService $verification): RedirectResponse
    {
        return $this->act(function () use ($user, $verification) {
            $user->alumniProfile ?? throw new DomainException('Hanya pengajuan yang sedang menunggu yang dapat ditolak.');
            $verification->adminReject($user->alumniProfile);
        }, 'Pengajuan berhasil ditolak.');
    }

    public function revoke(User $user, AlumniVerificationService $verification): RedirectResponse
    {
        return $this->act(function () use ($user, $verification) {
            $user->alumniProfile ?? throw new DomainException('Hanya alumni terverifikasi yang statusnya dapat dicabut.');
            $verification->revoke($user->alumniProfile);
        }, 'Status alumni berhasil dicabut.');
    }

    /**
     * Runs an admin verification action; rule violations come back as an
     * error flash.
     *
     * @param  callable(): void  $action
     */
    private function act(callable $action, string $success): RedirectResponse
    {
        try {
            $action();
        } catch (DomainException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', $success);
    }
}
