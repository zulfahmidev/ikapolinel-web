<?php

namespace App\Http\Controllers;

use App\Enums\CommunityMemberStatus;
use App\Models\Community;
use App\Models\CommunityMember;
use App\Services\CommunityMembershipService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class CommunityMembershipController extends Controller
{
    public function __construct(private CommunityMembershipService $memberships) {}

    public function store(Request $request, Community $community): RedirectResponse
    {
        // A repeated click finds the row it already made.
        if ($community->membershipOf($request->user()) === null) {
            Gate::authorize('join', $community);
        }

        $member = $this->memberships->join($community, $request->user());

        return back()->with('success', $member->status === CommunityMemberStatus::Pending
            ? 'Permintaan bergabung terkirim. Tunggu persetujuan admin komunitas.'
            : 'Anda sekarang anggota komunitas ini.');
    }

    public function destroy(Request $request, Community $community): RedirectResponse
    {
        Gate::authorize('leave', $community);

        $this->memberships->leave($community, $request->user());

        return back()->with('success', 'Anda tidak lagi menjadi anggota komunitas ini.');
    }

    /**
     * Community admin removes a member; anyone else gets 404.
     */
    public function remove(Community $community, CommunityMember $member): RedirectResponse
    {
        abort_unless(Gate::allows('removeMember', [$community, $member]), 404);

        $this->memberships->remove($member);

        return back()->with('success', 'Anggota dikeluarkan dari komunitas.');
    }
}
