<?php

namespace App\Http\Controllers\Community;

use App\Http\Controllers\Controller;
use App\Models\Community;
use App\Models\CommunityMember;
use App\Models\CommunityPosition;
use App\Models\CommunityPositionHolder;
use App\Services\CommunityStructureService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

/**
 * "Struktur" tab management, for the community's admins only
 * (docs/DESIGN.md 4.4). Everyone else gets 404.
 */
class StructureController extends Controller
{
    public function __construct(private CommunityStructureService $structure) {}

    public function store(Request $request, Community $community): RedirectResponse
    {
        $this->authorizeManage($community);

        $validated = $this->validatePosition($request);
        $this->structure->create($community, $validated['name'], $validated['parent_id']);

        return back()->with('success', 'Struktural berhasil ditambahkan.');
    }

    public function update(Request $request, Community $community, CommunityPosition $position): RedirectResponse
    {
        $this->authorizeManage($community);

        $validated = $this->validatePosition($request);
        $this->structure->update($position, $validated['name'], $validated['parent_id']);

        return back()->with('success', 'Struktural berhasil diperbarui.');
    }

    public function destroy(Community $community, CommunityPosition $position): RedirectResponse
    {
        $this->authorizeManage($community);

        $this->structure->delete($position);

        return back()->with('success', 'Struktural berhasil dihapus.');
    }

    public function move(Request $request, Community $community, CommunityPosition $position): RedirectResponse
    {
        $this->authorizeManage($community);

        $validated = $request->validate(['direction' => ['required', Rule::in(['up', 'down'])]]);
        $this->structure->move($position, $validated['direction']);

        return back();
    }

    public function storeHolder(Request $request, Community $community, CommunityPosition $position): RedirectResponse
    {
        $this->authorizeManage($community);

        $validated = $request->validate([
            'member_id' => ['required', 'integer'],
        ], attributes: ['member_id' => 'Anggota']);

        $member = $community->members()->active()->whereKey($validated['member_id'])->first();
        if ($member === null) {
            return back()->withErrors(['member_id' => 'Pilih anggota aktif komunitas ini.']);
        }

        $this->structure->addHolder($position, $member);

        return back()->with('success', 'Pengurus berhasil ditambahkan.');
    }

    public function destroyHolder(Community $community, CommunityPosition $position, CommunityPositionHolder $holder): RedirectResponse
    {
        $this->authorizeManage($community);

        $this->structure->removeHolder($holder);

        return back()->with('success', 'Pengurus dilepas dari jabatannya.');
    }

    /**
     * Active members (admins included) matching a name, for "Tambah pengurus".
     */
    public function searchMembers(Request $request, Community $community): JsonResponse
    {
        $this->authorizeManage($community);

        $search = trim((string) $request->query('q', ''));

        $members = $community->members()
            ->active()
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
     * @return array{name: string, parent_id: int|null}
     */
    private function validatePosition(Request $request): array
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'parent_id' => ['nullable', 'integer'],
        ], attributes: ['name' => 'Nama struktural', 'parent_id' => 'Atasan']);

        return [
            'name' => (string) $validated['name'],
            'parent_id' => isset($validated['parent_id']) ? (int) $validated['parent_id'] : null,
        ];
    }

    private function authorizeManage(Community $community): void
    {
        abort_unless(Gate::allows('manage', $community), 404);
    }
}
