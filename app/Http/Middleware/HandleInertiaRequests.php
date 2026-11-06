<?php

namespace App\Http\Middleware;

use App\Enums\AlumniStatus;
use App\Models\AlumniProfile;
use App\Models\Community;
use App\Models\RecommendationRequest;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $this->authUser($request->user()),
            ],
            // Always sent, also on partial reloads: otherwise the client keeps
            // the previous flash and shows the same toast again.
            'flash' => Inertia::always([
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ]),
            // Admin pages only: badge on the "Pengajuan" menu. Always present
            // (null elsewhere) so a value shared once never sticks around.
            'admin' => fn () => $request->routeIs('admin.*') && $request->user()?->isAdmin()
                ? ['pending_applications_count' => AlumniProfile::query()->where('status', AlumniStatus::Pending)->count()]
                : null,
            // Site footer: latest communities and the admin contact. Null on
            // admin pages, which have no site footer.
            'footer' => fn () => $request->routeIs('admin.*') ? null : [
                'communities' => Community::query()->latest()->limit(5)->get(['name', 'slug'])
                    ->map(fn (Community $community) => ['name' => $community->name, 'slug' => $community->slug])
                    ->all(),
                'contact_email' => config('mail.from.address'),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * The final `auth.user` shape shared with every page (TS type AuthUser).
     *
     * @return array<string, mixed>|null
     */
    protected function authUser(?User $user): ?array
    {
        if (! $user) {
            return null;
        }

        $user->loadMissing(['roles', 'profile', 'alumniProfile']);

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'username' => $user->username,
            'avatar_url' => $user->profilePhotoUrl(),
            'roles' => $user->roles->map(fn (Role $role) => $role->name->value)->values()->all(),
            'is_admin' => $user->isAdmin(),
            'is_super_admin' => $user->isSuperAdmin(),
            'is_verified_alumni' => $user->isVerifiedAlumni(),
            'has_pending_recommendations' => RecommendationRequest::query()
                ->awaitingResponse()
                ->where('recommender_id', $user->id)
                ->exists(),
            // Read by the account settings page (verification notice).
            'email_verified_at' => $user->email_verified_at?->toIso8601String(),
        ];
    }
}
