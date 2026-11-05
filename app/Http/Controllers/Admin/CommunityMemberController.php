<?php

namespace App\Http\Controllers\Admin;

use App\Enums\CommunityMemberRole;
use App\Http\Controllers\Controller;
use App\Models\Community;
use App\Models\CommunityMember;
use App\Services\CommunityMembershipService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Site admins set community roles, e.g. to appoint a community's first admin.
 */
class CommunityMemberController extends Controller
{
    public function update(Request $request, Community $community, CommunityMember $member, CommunityMembershipService $memberships): RedirectResponse
    {
        $validated = $request->validate([
            'role' => ['required', Rule::enum(CommunityMemberRole::class)],
        ], attributes: ['role' => 'Peran']);

        $memberships->setRole($member, CommunityMemberRole::from($validated['role']));

        return back()->with('success', 'Peran anggota berhasil diperbarui.');
    }
}
