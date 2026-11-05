<?php

namespace App\Http\Controllers\Community;

use App\Enums\CommunityJoinMode;
use App\Enums\CommunityMemberRole;
use App\Enums\CommunityMemberStatus;
use App\Enums\ImagePreset;
use App\Http\Controllers\Controller;
use App\Http\Requests\Community\ProfileRequest;
use App\Models\Community;
use App\Models\CommunityMember;
use App\Services\CommunityMembershipService;
use App\Services\ImageUploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

/**
 * "Pengaturan" tab of a community page, for that community's admins only
 * (docs/DESIGN.md 4.4). Everyone else gets 404.
 */
class SettingsController extends Controller
{
    public function __construct(
        private CommunityMembershipService $memberships,
        private ImageUploadService $images,
    ) {}

    public function updateProfile(ProfileRequest $request, Community $community): RedirectResponse
    {
        $this->authorizeManage($community);

        $old = ['profile_photo_path' => $community->profile_photo_path, 'cover_path' => $community->cover_path];

        $community->fill($request->profileData());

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

        return back()->with('success', 'Profil komunitas berhasil diperbarui.');
    }

    public function updateJoinMode(Request $request, Community $community): RedirectResponse
    {
        $this->authorizeManage($community);

        $validated = $request->validate([
            'join_mode' => ['required', Rule::enum(CommunityJoinMode::class)],
        ], attributes: ['join_mode' => 'Cara bergabung']);

        $community->update(['join_mode' => $validated['join_mode']]);

        return back()->with('success', 'Cara bergabung berhasil diperbarui.');
    }

    public function approve(Community $community, CommunityMember $member): RedirectResponse
    {
        $this->authorizeManage($community);
        abort_unless($member->status === CommunityMemberStatus::Pending, 404);

        $this->memberships->approve($member);

        return back()->with('success', 'Permintaan bergabung disetujui.');
    }

    public function reject(Community $community, CommunityMember $member): RedirectResponse
    {
        $this->authorizeManage($community);
        abort_unless($member->status === CommunityMemberStatus::Pending, 404);

        $this->memberships->remove($member);

        return back()->with('success', 'Permintaan bergabung ditolak.');
    }

    public function storeAdmin(Request $request, Community $community): RedirectResponse
    {
        $this->authorizeManage($community);

        $validated = $request->validate([
            'member_id' => ['required', 'integer', Rule::exists('community_members', 'id')
                ->where('community_id', $community->id)
                ->where('status', CommunityMemberStatus::Active->value)],
        ], attributes: ['member_id' => 'Anggota']);

        $this->memberships->setRole($community->members()->whereKey($validated['member_id'])->firstOrFail(), CommunityMemberRole::Admin);

        return back()->with('success', 'Admin berhasil ditambahkan.');
    }

    public function destroyAdmin(Community $community, CommunityMember $member): RedirectResponse
    {
        $this->authorizeManage($community);

        $this->memberships->setRole($member, CommunityMemberRole::Member);

        return back()->with('success', 'Peran admin dicabut.');
    }

    /**
     * Active non-admin members matching a name, for the "add admin" search.
     */
    public function searchMembers(Request $request, Community $community): JsonResponse
    {
        $this->authorizeManage($community);

        $search = trim((string) $request->query('q', ''));

        $members = $community->members()
            ->active()
            ->where('role', CommunityMemberRole::Member)
            ->with('user.alumniProfile')
            ->when($search !== '', fn ($q) => $q->whereHas('user', fn ($q) => $q
                ->where('name', 'like', '%'.addcslashes($search, '%_\\').'%')))
            ->limit(10)
            ->get()
            ->map(fn (CommunityMember $m) => [
                'id' => $m->id,
                'name' => $m->user->name,
                'username' => $m->user->username,
                'profile_photo_url' => $m->user->profilePhotoUrl(),
                'can_view_profile' => Gate::allows('view', $m->user),
            ]);

        return response()->json($members);
    }

    /**
     * Images inserted from the rich text editor by community admins.
     */
    public function storeImage(Request $request, Community $community): JsonResponse
    {
        $this->authorizeManage($community);

        $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ], attributes: ['image' => 'Gambar']);

        $path = $this->images->store($request->file('image'), ImagePreset::EditorImage);
        [$width, $height] = $this->images->size($path);

        return response()->json(['url' => $this->images->url($path), 'width' => $width, 'height' => $height]);
    }

    private function authorizeManage(Community $community): void
    {
        abort_unless(Gate::allows('manage', $community), 404);
    }
}
