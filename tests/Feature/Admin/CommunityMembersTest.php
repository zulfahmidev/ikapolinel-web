<?php

use App\Enums\CommunityMemberRole;
use App\Models\Community;
use App\Models\CommunityMember;
use App\Models\User;

it('lets site admins change a member role in the admin panel', function () {
    $c = Community::factory()->create();
    $m = CommunityMember::factory()->for($c)->create();
    $siteAdmin = User::factory()->admin()->create();

    $this->actingAs($siteAdmin)->put(route('admin.communities.members.update', [$c, $m]), ['role' => 'admin'])
        ->assertRedirect()->assertSessionHasNoErrors();
    expect($m->refresh()->role)->toBe(CommunityMemberRole::Admin)->and($c->isAdminedBy($m->user))->toBeTrue();

    $this->actingAs($siteAdmin)->put(route('admin.communities.members.update', [$c, $m]), ['role' => 'member']);
    expect($m->refresh()->role)->toBe(CommunityMemberRole::Member);
});

it('validates the role value', function () {
    $c = Community::factory()->create();
    $m = CommunityMember::factory()->for($c)->create();

    $this->actingAs(User::factory()->admin()->create())->put(route('admin.communities.members.update', [$c, $m]), ['role' => 'owner'])
        ->assertSessionHasErrors('role');
});

it('refuses pending rows and rows of another community', function () {
    $c = Community::factory()->create();
    $pending = CommunityMember::factory()->for($c)->pending()->create();
    $other = CommunityMember::factory()->create();
    $siteAdmin = User::factory()->admin()->create();

    $this->actingAs($siteAdmin)->put(route('admin.communities.members.update', [$c, $pending]), ['role' => 'admin'])->assertNotFound();
    $this->actingAs($siteAdmin)->put(route('admin.communities.members.update', [$c, $other]), ['role' => 'admin'])->assertNotFound();

    expect($pending->refresh()->role)->toBe(CommunityMemberRole::Member)->and($other->refresh()->role)->toBe(CommunityMemberRole::Member);
});

it('forbids non-admin users', function () {
    $c = Community::factory()->create();
    $m = CommunityMember::factory()->for($c)->create();
    $communityAdmin = CommunityMember::factory()->for($c)->admin()->create()->user;

    $this->actingAs($communityAdmin)->put(route('admin.communities.members.update', [$c, $m]), ['role' => 'admin'])->assertForbidden();

    expect($m->refresh()->role)->toBe(CommunityMemberRole::Member);
});

it('lists active members on the community edit page, admins first', function () {
    $c = Community::factory()->create();
    $member = CommunityMember::factory()->for($c)->for(User::factory()->state(['name' => 'Budi Anggota']))->create();
    $admin = CommunityMember::factory()->for($c)->for(User::factory()->state(['name' => 'Zaki Admin']))->admin()->create();
    CommunityMember::factory()->for($c)->pending()->create();

    $this->actingAs(User::factory()->admin()->create())->get(route('admin.communities.edit', $c))
        ->assertInertia(fn ($p) => $p->has('members', 2)
            ->where('members.0.id', $admin->id)->where('members.0.role', 'admin')
            ->where('members.1.id', $member->id)->where('members.1.name', 'Budi Anggota'));
});

it('filters members on the edit page by name', function () {
    $c = Community::factory()->create();
    CommunityMember::factory()->for($c)->for(User::factory()->state(['name' => 'Budi Anggota']))->create();
    CommunityMember::factory()->for($c)->for(User::factory()->state(['name' => 'Citra Lestari']))->create();

    $this->actingAs(User::factory()->admin()->create())->get(route('admin.communities.edit', [$c, 'members_search' => 'citra']))
        ->assertInertia(fn ($p) => $p->has('members', 1)->where('members.0.name', 'Citra Lestari')->where('membersSearch', 'citra'));
});

it('sends the total active member count with the capped list', function () {
    $c = Community::factory()->create();
    CommunityMember::factory()->for($c)->create();
    CommunityMember::factory()->for($c)->create();
    CommunityMember::factory()->for($c)->pending()->create();

    $this->actingAs(User::factory()->admin()->create())->get(route('admin.communities.edit', $c))
        ->assertInertia(fn ($p) => $p->where('membersTotal', 2)->where('membersLimit', 200));
});

it('opens the requested tab on the community edit page', function () {
    $c = Community::factory()->create();
    $siteAdmin = User::factory()->admin()->create();

    $this->actingAs($siteAdmin)->get(route('admin.communities.edit', $c))->assertInertia(fn ($p) => $p->where('tab', 'profile'));
    $this->actingAs($siteAdmin)->get(route('admin.communities.edit', [$c, 'tab' => 'members']))->assertInertia(fn ($p) => $p->where('tab', 'members'));
    $this->actingAs($siteAdmin)->get(route('admin.communities.edit', [$c, 'tab' => 'x']))->assertInertia(fn ($p) => $p->where('tab', 'profile'));
    $this->actingAs($siteAdmin)->get(route('admin.communities.edit', [$c, 'tab' => 'contact']))->assertInertia(fn ($p) => $p->where('tab', 'contact'));
});
