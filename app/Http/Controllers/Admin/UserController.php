<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AlumniStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\ProfileResource;
use App\Models\AuditLog;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Registered users and their full profiles. Alumni actions (verify, revoke)
 * arrive with Task 7.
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
        ]);
    }
}
