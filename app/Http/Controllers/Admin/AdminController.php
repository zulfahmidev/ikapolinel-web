<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use App\Services\AdminManagementService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function __construct(private AdminManagementService $admins) {}

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $admins = User::query()
            ->whereHas('roles')
            ->with('roles')
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->roles->map(fn (Role $role) => $role->name->value)->values(),
                'is_super_admin' => $user->isSuperAdmin(),
                'granted_at' => $user->roles->max('pivot.created_at'),
            ]);

        return Inertia::render('admin/admins/index', [
            'admins' => $admins,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate(['email' => ['required', 'email', 'max:255']]);

        $this->admins->grantAdminByEmail($data['email']);

        return back()->with('success', 'Admin berhasil ditambahkan.');
    }

    public function destroy(User $user): RedirectResponse
    {
        $this->admins->revokeAdmin($user);

        return back()->with('success', 'Akses admin berhasil dicabut.');
    }
}
