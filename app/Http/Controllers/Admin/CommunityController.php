<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AuditAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CommunityRequest;
use App\Models\Community;
use App\Services\AuditLogger;
use App\Services\ImageUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CommunityController extends Controller
{
    public function __construct(private AuditLogger $audit, private ImageUploadService $images) {}

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $communities = Community::query()
            ->withCount('news')
            ->when($search !== '', fn ($q) => $q->where('name', 'like', '%'.addcslashes($search, '%_\\').'%'))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Community $community) => [
                'id' => $community->id,
                'name' => $community->name,
                'slug' => $community->slug,
                'summary' => $community->summary,
                'profile_photo_url' => $community->profilePhotoUrl(),
                'news_count' => $community->news_count,
                'updated_at' => $community->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/communities/index', [
            'communities' => $communities,
            'filters' => ['search' => $search],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/communities/form', [
            'community' => null,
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
            $community->profile_photo_path = $this->images->store($photo, 'communities', 600);
        }

        if ($cover = $request->file('cover')) {
            $community->cover_path = $this->images->store($cover, 'communities');
        }

        $community->save();
        $this->audit->log(AuditAction::CommunityCreated, $community);

        return to_route('admin.communities.edit', $community)->with('success', __('admin.communities.created'));
    }

    public function edit(Community $community): Response
    {
        return Inertia::render('admin/communities/form', [
            'community' => [
                'id' => $community->id,
                'name' => $community->name,
                'slug' => $community->slug,
                'summary' => $community->summary,
                'content' => $community->content,
                'contact_email' => $community->contact_email,
                'contact_phone' => $community->contact_phone,
                'social_links' => (object) ($community->social_links ?? []),
                'profile_photo_url' => $community->profilePhotoUrl(),
                'cover_url' => $community->coverUrl(),
            ],
            'socialNetworks' => CommunityRequest::SOCIAL_NETWORKS,
        ]);
    }

    public function update(CommunityRequest $request, Community $community): RedirectResponse
    {
        $old = ['profile_photo_path' => $community->profile_photo_path, 'cover_path' => $community->cover_path];

        $community->fill($request->communityData($community));

        if ($photo = $request->file('profile_photo')) {
            $community->profile_photo_path = $this->images->store($photo, 'communities', 600);
        } elseif ($request->boolean('remove_profile_photo')) {
            $community->profile_photo_path = null;
        }

        if ($cover = $request->file('cover')) {
            $community->cover_path = $this->images->store($cover, 'communities');
        } elseif ($request->boolean('remove_cover')) {
            $community->cover_path = null;
        }

        $community->save();

        if ($fields = $this->audit->changedFields($community)) {
            $this->audit->log(AuditAction::CommunityUpdated, $community, ['fields' => $fields]);
        }

        foreach ($old as $column => $path) {
            if ($path !== $community->{$column}) {
                $this->images->delete($path);
            }
        }

        return back()->with('success', __('admin.communities.updated'));
    }

    /**
     * Soft delete: linked news and events stay, the links are just no longer shown.
     */
    public function destroy(Community $community): RedirectResponse
    {
        $community->delete();
        $this->audit->log(AuditAction::CommunityDeleted, $community);

        return to_route('admin.communities.index')->with('success', __('admin.communities.deleted'));
    }
}
