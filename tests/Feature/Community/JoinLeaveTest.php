<?php

use App\Enums\AlumniStatus;
use App\Enums\CommunityMemberStatus;
use App\Models\Community;
use App\Models\CommunityMember;
use App\Models\User;

it('joins an open community as active member', function () {
    $c = Community::factory()->create();
    $u = User::factory()->verifiedAlumni()->create();

    $this->actingAs($u)->post(route('communities.join', $c))->assertRedirect();

    $m = $c->membershipOf($u);
    expect($m->status)->toBe(CommunityMemberStatus::Active)->and($m->isAdmin())->toBeFalse();
});

it('creates a pending row in approval mode', function () {
    $c = Community::factory()->create(['join_mode' => 'approval']);
    $u = User::factory()->verifiedAlumni()->create();

    $this->actingAs($u)->post(route('communities.join', $c))->assertRedirect();

    expect($c->membershipOf($u)->status)->toBe(CommunityMemberStatus::Pending);
});

it('is idempotent on repeated join', function () {
    $c = Community::factory()->create();
    $u = User::factory()->verifiedAlumni()->create();

    $this->actingAs($u)->post(route('communities.join', $c))->assertRedirect();
    $this->actingAs($u)->post(route('communities.join', $c))->assertRedirect();

    expect(CommunityMember::count())->toBe(1);
});

it('forbids unverified users and redirects guests', function () {
    $c = Community::factory()->create();

    $this->actingAs(User::factory()->create())->post(route('communities.join', $c))->assertForbidden();
    auth()->logout();
    $this->post(route('communities.join', $c))->assertRedirect(route('login'));

    expect(CommunityMember::count())->toBe(0);
});

it('lets pending applicants cancel and members leave', function () {
    $c = Community::factory()->create();
    $pending = CommunityMember::factory()->for($c)->pending()->create();
    $member = CommunityMember::factory()->for($c)->admin()->create();

    $this->actingAs($pending->user)->delete(route('communities.leave', $c))->assertRedirect();
    $this->actingAs($member->user)->delete(route('communities.leave', $c))->assertRedirect();

    expect(CommunityMember::count())->toBe(0);
});

it('404s for deleted communities', function () {
    $c = Community::factory()->create();
    $c->delete();

    $this->actingAs(User::factory()->verifiedAlumni()->create())->post(route('communities.join', $c->slug))->assertNotFound();
});

it('keeps membership when alumni verification is revoked', function () {
    $c = Community::factory()->create();
    $u = User::factory()->verifiedAlumni()->create();
    $this->actingAs($u)->post(route('communities.join', $c));

    $u->alumniProfile->update(['status' => AlumniStatus::Unverified]);

    expect($c->membershipOf($u))->not->toBeNull();
    $this->actingAs($u->refresh())->get(route('communities.show', $c))
        ->assertInertia(fn ($p) => $p->where('membership.status', 'active'));
});

it('sends membership and can props, null for guests', function () {
    $c = Community::factory()->create(['join_mode' => 'approval']);

    $this->get(route('communities.show', $c))->assertInertia(fn ($p) => $p
        ->where('membership', null)
        ->where('can', ['join' => false, 'manage' => false])
        ->where('community.join_mode', 'approval'));

    $u = User::factory()->verifiedAlumni()->create();
    $this->actingAs($u)->get(route('communities.show', $c))->assertInertia(fn ($p) => $p
        ->where('membership', null)
        ->where('can', ['join' => true, 'manage' => false]));

    CommunityMember::factory()->for($c)->for($u)->admin()->create();
    $this->actingAs($u)->get(route('communities.show', $c))->assertInertia(fn ($p) => $p
        ->where('membership', ['status' => 'active', 'role' => 'admin'])
        ->where('can', ['join' => false, 'manage' => true]));
});
