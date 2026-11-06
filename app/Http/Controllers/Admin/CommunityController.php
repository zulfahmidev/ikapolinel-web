<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ImagePreset;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CommunityRequest;
use App\Models\Community;
use App\Models\CommunityCategory;
use App\Models\CommunityMember;
use App\Services\ImageUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class CommunityController extends Controller
{
    /** Members listed on the edit page; the name search reaches the rest. */
    private const MEMBERS_LIMIT = 200;

    public function __construct(private ImageUploadService $images) {}

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'category' => ['nullable', 'integer'],
        ]);
        $search = trim((string) ($filters['search'] ?? ''));

        $communities = Community::query()
            ->with('category:id,name')
            ->withCount('news')
            ->when($search !== '', fn ($q) => $q->where('name', 'like', '%'.addcslashes($search, '%_\\').'%'))
            ->when($filters['category'] ?? null, fn ($q, int|string $id) => $q->where('community_category_id', $id))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Community $community) => [
                'id' => $community->id,
                'name' => $community->name,
                'slug' => $community->slug,
                'summary' => $community->summary,
                'profile_photo_url' => $community->profilePhotoUrl(),
                'category' => $community->category?->name,
                'news_count' => $community->news_count,
                'updated_at' => $community->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/communities/index', [
            'communities' => $communities,
            'filters' => [
                'search' => $search,
                'category' => isset($filters['category']) ? (int) $filters['category'] : null,
            ],
            'categories' => $this->categoryOptions(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/communities/form', [
            'community' => null,
            'categories' => $this->categoryOptions(),
            'socialNetworks' => CommunityRequest::SOCIAL_NETWORKS,
        ]);
    }

    public function store(CommunityRequest $request): RedirectResponse
    {
        $community = new Community([
            ...$request->communityData(),
            'created_by' => $request->user()?->id,
        ]);

        if ($photo = $request->file('profile_photo')) {
            $community->profile_photo_path = $this->images->store($photo, ImagePreset::CommunityPhoto);
        }

        if ($cover = $request->file('cover')) {
            $community->cover_path = $this->images->store($cover, ImagePreset::CommunityCover);
        }

        $community->save();

        return to_route('admin.communities.edit', $community)->with('success', 'Komunitas berhasil dibuat.');
    }

    public function edit(Request $request, Community $community): Response
    {
        $membersSearch = trim((string) $request->query('members_search', ''));

        return Inertia::render('admin/communities/form', [
            'community' => [
                'id' => $community->id,
                'name' => $community->name,
                'slug' => $community->slug,
                'community_category_id' => $community->community_category_id,
                'summary' => $community->summary,
                'content' => $community->content,
                'contact_email' => $community->contact_email,
                'contact_phone' => $community->contact_phone,
                'social_links' => (object) ($community->social_links ?? []),
                'profile_photo_url' => $community->profilePhotoUrl(),
                'cover_url' => $community->coverUrl(),
            ],
            'categories' => $this->categoryOptions(),
            'socialNetworks' => CommunityRequest::SOCIAL_NETWORKS,
            // Active members, admins first, so a site admin can set roles.
            'members' => $community->members()
                ->active()
                ->join('users', 'users.id', '=', 'community_members.user_id')
                ->when($membersSearch !== '', fn ($q) => $q->where('users.name', 'like', '%'.addcslashes($membersSearch, '%_\\').'%'))
                ->orderByRaw("community_members.role = 'admin' desc")
                ->orderBy('users.name')
                ->limit(self::MEMBERS_LIMIT)
                ->get(['community_members.*', 'users.name', 'users.username'])
                ->map(fn (CommunityMember $m) => [
                    'id' => $m->id,
                    'name' => $m->getAttribute('name'),
                    'username' => $m->getAttribute('username'),
                    'role' => $m->role->value,
                ]),
            'membersSearch' => $membersSearch,
            'membersTotal' => $community->members()->active()->count(),
            'membersLimit' => self::MEMBERS_LIMIT,
            'tab' => in_array($request->query('tab'), ['contact', 'members'], true) ? $request->query('tab') : 'profile',
        ]);
    }

    public function update(CommunityRequest $request, Community $community): RedirectResponse
    {
        $old = ['profile_photo_path' => $community->profile_photo_path, 'cover_path' => $community->cover_path];

        $community->fill($request->communityData($community));

        if ($photo = $request->file('profile_photo')) {
            $community->profile_photo_path = $this->images->store($photo, ImagePreset::CommunityPhoto);
        } elseif ($request->boolean('remove_profile_photo')) {
            $community->profile_photo_path = null;
        }

        if ($cover = $request->file('cover')) {
            $community->cover_path = $this->images->store($cover, ImagePreset::CommunityCover);
        } elseif ($request->boolean('remove_cover')) {
            $community->cover_path = null;
        }

        $community->save();

        foreach ($old as $column => $path) {
            if ($path !== $community->{$column}) {
                $this->images->delete($path);
            }
        }

        return back()->with('success', 'Komunitas berhasil diperbarui.');
    }

    /**
     * Soft delete: linked news and events stay, the links are just no longer shown.
     */
    public function destroy(Community $community): RedirectResponse
    {
        $community->delete();

        return to_route('admin.communities.index')->with('success', 'Komunitas berhasil dihapus.');
    }

    /**
     * @return Collection<int, array{value: int, label: string}>
     */
    private function categoryOptions(): Collection
    {
        return CommunityCategory::query()->orderBy('name')->get(['id', 'name'])
            ->map(fn (CommunityCategory $c) => ['value' => $c->id, 'label' => $c->name]);
    }
}
