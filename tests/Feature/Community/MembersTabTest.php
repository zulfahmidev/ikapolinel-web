<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Community;
use App\Models\CommunityMember;
use App\Models\User;
use Illuminate\Support\Facades\DB;

it('lists only active members newest first for verified alumni', function () {
    $c = Community::factory()->create();
    $old = CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->create(['created_at' => now()->subDays(2)]);
    $new = CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->admin()->create(['created_at' => now()->subDay()]);
    CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->pending()->create();

    $this->actingAs(User::factory()->verifiedAlumni()->create())
        ->get(route('communities.show', [$c, 'tab' => 'members']))
        ->assertInertia(fn ($p) => $p->where('tab', 'members')
            ->where('members.data.0.id', $new->id)
            ->where('members.data.1.id', $old->id)
            ->has('members.data', 2));
});

it('omits members whose profile the viewer may not see', function () {
    $c = Community::factory()->create();
    $visible = CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->create();
    CommunityMember::factory()->for($c)->for(User::factory())->create(); // no longer a verified alumnus

    $this->actingAs(User::factory()->verifiedAlumni()->create())
        ->get(route('communities.show', [$c, 'tab' => 'members']))
        ->assertInertia(fn ($p) => $p->has('members.data', 1)->where('members.data.0.id', $visible->id));
});

it('shows guests the count but no names', function () {
    $c = Community::factory()->create();
    CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->create();
    CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->create();

    $this->get(route('communities.show', [$c, 'tab' => 'members']))
        ->assertInertia(fn ($p) => $p->has('members.data', 0)->where('counts.members', 2));
});

it('counts all active members regardless of hidden profiles', function () {
    $c = Community::factory()->create();
    CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->create();
    CommunityMember::factory()->for($c)->for(User::factory())->create();
    CommunityMember::factory()->for($c)->pending()->create();

    $this->actingAs(User::factory()->verifiedAlumni()->create())
        ->get(route('communities.show', $c))
        ->assertInertia(fn ($p) => $p->where('counts.members', 2));
});

it('sends only name, username, photo and profile access', function () {
    $c = Community::factory()->create();
    CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->create();

    $this->actingAs(User::factory()->verifiedAlumni()->create())
        ->get(route('communities.show', [$c, 'tab' => 'members']))
        ->assertInertia(fn ($p) => $p->has('members.data.0', fn ($m) => $m
            ->hasAll(['id', 'name', 'username', 'profile_photo_url', 'can_view_profile'])
            ->missing('email')
            ->missing('role')));
});

it('shows every active member to the community admin, ignoring profile privacy', function () {
    $c = Community::factory()->create();
    $admin = CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->admin()->create();
    $hidden = CommunityMember::factory()->for($c)->for(User::factory())->create();

    $this->actingAs($admin->user)
        ->get(route('communities.show', [$c, 'tab' => 'members']))
        ->assertInertia(fn ($p) => $p->has('members.data', 2)
            ->where('members.data', fn ($rows) => collect($rows)->firstWhere('id', $hidden->id)['can_view_profile'] === false));
});

it('lets the community admin remove a member who can then rejoin', function () {
    $c = Community::factory()->create();
    $admin = CommunityMember::factory()->for($c)->admin()->create();
    $member = CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->create();

    $this->actingAs($admin->user)->delete(route('communities.members.destroy', [$c, $member]))->assertRedirect();
    expect(CommunityMember::find($member->id))->toBeNull();

    $this->actingAs($member->user)->post(route('communities.join', $c))->assertRedirect();
    expect($c->membershipOf($member->user))->not->toBeNull();
});

it('lets an admin remove themselves', function () {
    $c = Community::factory()->create();
    $admin = CommunityMember::factory()->for($c)->admin()->create();

    $this->actingAs($admin->user)->delete(route('communities.members.destroy', [$c, $admin]))->assertRedirect();

    expect(CommunityMember::count())->toBe(0);
});

it('404s removal for non-admins and for rows of another community', function () {
    [$c1, $c2] = Community::factory()->count(2)->create();
    $admin = CommunityMember::factory()->for($c1)->admin()->create();
    $member = CommunityMember::factory()->for($c1)->create();
    $other = CommunityMember::factory()->for($c2)->create();

    $this->actingAs($member->user)->delete(route('communities.members.destroy', [$c1, $admin]))->assertNotFound();
    $this->actingAs($admin->user)->delete(route('communities.members.destroy', [$c1, $other]))->assertNotFound();
    $this->actingAs(User::factory()->admin()->create())->delete(route('communities.members.destroy', [$c1, $member]))->assertNotFound();

    expect(CommunityMember::count())->toBe(3);
});

it('skips posts, members and settings data on a tab-only partial reload', function () {
    $c = Community::factory()->create();
    $admin = CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->admin()->create()->user;
    $version = app(HandleInertiaRequests::class)->version(request());

    DB::enableQueryLog();
    $this->actingAs($admin)->withHeaders([
        'X-Inertia' => 'true',
        'X-Inertia-Version' => (string) $version,
        'X-Inertia-Partial-Component' => 'public/communities/show',
        'X-Inertia-Partial-Data' => 'tab',
    ])->get(route('communities.show', [$c, 'tab' => 'members']))->assertOk()->assertJsonPath('props.tab', 'members');

    $sql = collect(DB::getQueryLog())->pluck('query')->implode("\n");
    expect($sql)->not->toContain('from `news`')
        ->and($sql)->not->toContain('from `events`')
        ->and($sql)->not->toContain('`community_members`.`status` = ? order by');
});

it('sends join dates only to the community admin', function () {
    $c = Community::factory()->create();
    $admin = CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->admin()->create();

    $this->actingAs($admin->user)->get(route('communities.show', [$c, 'tab' => 'members']))
        ->assertInertia(fn ($p) => $p->where('members.data.0.joined_at', $admin->created_at->toIso8601String()));

    $this->actingAs(User::factory()->verifiedAlumni()->create())->get(route('communities.show', [$c, 'tab' => 'members']))
        ->assertInertia(fn ($p) => $p->missing('members.data.0.joined_at'));
});

it('always sends a fresh flash, even on partial reloads', function () {
    $c = Community::factory()->create();
    $version = app(HandleInertiaRequests::class)->version(request());

    $this->withHeaders([
        'X-Inertia' => 'true',
        'X-Inertia-Version' => (string) $version,
        'X-Inertia-Partial-Component' => 'public/communities/show',
        'X-Inertia-Partial-Data' => 'tab',
    ])->get(route('communities.show', [$c, 'tab' => 'news']))
        ->assertOk()
        ->assertJsonPath('props.flash', ['success' => null, 'error' => null]);
});
