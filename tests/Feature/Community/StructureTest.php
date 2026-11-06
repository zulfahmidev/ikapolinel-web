<?php

use App\Models\Community;
use App\Models\CommunityMember;
use App\Models\CommunityPosition;
use App\Models\User;

function structureCommunity(): array
{
    $c = Community::factory()->create();
    $admin = CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->admin()->create()->user;

    return [$c, $admin];
}

function makePosition(Community $c, string $name, ?CommunityPosition $parent = null, int $order = 0): CommunityPosition
{
    return $c->positions()->create(['name' => $name, 'parent_id' => $parent?->id, 'sort_order' => $order]);
}

it('lets community admins add, rename and nest positions', function () {
    [$c, $admin] = structureCommunity();

    $this->actingAs($admin)->post(route('communities.positions.store', $c), ['name' => 'Ketua Umum'])->assertSessionHasNoErrors();
    $chair = $c->positions()->firstOrFail();
    $this->post(route('communities.positions.store', $c), ['name' => 'Kabid Humas', 'parent_id' => $chair->id])->assertSessionHasNoErrors();
    $head = $c->positions()->where('name', 'Kabid Humas')->firstOrFail();

    expect($head->parent_id)->toBe($chair->id);

    $this->put(route('communities.positions.update', [$c, $head]), ['name' => 'Kabid Pemrograman', 'parent_id' => null])->assertSessionHasNoErrors();

    expect($head->refresh())->name->toBe('Kabid Pemrograman')->parent_id->toBeNull()->sort_order->toBe(1);
});

it('validates the position name', function () {
    [$c, $admin] = structureCommunity();

    $this->actingAs($admin)->post(route('communities.positions.store', $c), ['name' => ''])->assertSessionHasErrors('name');
    $this->post(route('communities.positions.store', $c), ['name' => str_repeat('a', 101)])->assertSessionHasErrors('name');
});

it('limits the structure to three levels', function () {
    [$c, $admin] = structureCommunity();
    $one = makePosition($c, 'Ketua');
    $two = makePosition($c, 'Kabid', $one);
    $three = makePosition($c, 'Anggota', $two);
    $other = makePosition($c, 'Sekretaris');
    makePosition($c, 'Staf', $other);

    $this->actingAs($admin)->post(route('communities.positions.store', $c), ['name' => 'Terlalu dalam', 'parent_id' => $three->id])
        ->assertSessionHasErrors('parent_id');
    // Moving a two-level branch under a second-level position would make four levels.
    $this->put(route('communities.positions.update', [$c, $other]), ['name' => 'Sekretaris', 'parent_id' => $two->id])
        ->assertSessionHasErrors('parent_id');
    $this->put(route('communities.positions.update', [$c, $other]), ['name' => 'Sekretaris', 'parent_id' => $one->id])
        ->assertSessionHasNoErrors();

    expect($other->refresh()->parent_id)->toBe($one->id);
});

it('rejects a parent that is the position itself, below it, or from another community', function () {
    [$c, $admin] = structureCommunity();
    $one = makePosition($c, 'Ketua');
    $two = makePosition($c, 'Kabid', $one);
    $foreign = makePosition(Community::factory()->create(), 'Ketua lain');

    $this->actingAs($admin);
    $this->put(route('communities.positions.update', [$c, $one]), ['name' => 'Ketua', 'parent_id' => $one->id])->assertSessionHasErrors('parent_id');
    $this->put(route('communities.positions.update', [$c, $one]), ['name' => 'Ketua', 'parent_id' => $two->id])->assertSessionHasErrors('parent_id');
    $this->post(route('communities.positions.store', $c), ['name' => 'Kabid', 'parent_id' => $foreign->id])->assertSessionHasErrors('parent_id');

    expect($one->refresh()->parent_id)->toBeNull();
});

it('reorders siblings', function () {
    [$c, $admin] = structureCommunity();
    $a = makePosition($c, 'Ketua', order: 0);
    $b = makePosition($c, 'Wakil', order: 1);
    $d = makePosition($c, 'Sekretaris', order: 2);

    $this->actingAs($admin)->post(route('communities.positions.move', [$c, $d]), ['direction' => 'up'])->assertRedirect();
    $this->post(route('communities.positions.move', [$c, $a]), ['direction' => 'up'])->assertRedirect();

    expect($c->positions()->orderBy('sort_order')->pluck('name')->all())->toBe(['Ketua', 'Sekretaris', 'Wakil'])
        ->and($b->refresh()->sort_order)->toBe(2);
});

it('deletes a position and its holders but not one with children', function () {
    [$c, $admin] = structureCommunity();
    $one = makePosition($c, 'Ketua');
    $two = makePosition($c, 'Kabid', $one);
    $member = CommunityMember::factory()->for($c)->create();
    $two->holders()->create(['community_member_id' => $member->id]);

    $this->actingAs($admin)->delete(route('communities.positions.destroy', [$c, $one]))->assertSessionHasErrors('position');
    $this->delete(route('communities.positions.destroy', [$c, $two]))->assertSessionHasNoErrors();

    expect(CommunityPosition::find($two->id))->toBeNull()
        ->and($member->fresh())->not->toBeNull()
        ->and(CommunityPosition::find($one->id))->not->toBeNull();
    $this->assertDatabaseCount('community_position_holders', 0);
});

it('places active members of the community in positions', function () {
    [$c, $admin] = structureCommunity();
    $p = makePosition($c, 'Anggota Bidang Humas');
    $a = CommunityMember::factory()->for($c)->create();
    $b = CommunityMember::factory()->for($c)->create();
    $pending = CommunityMember::factory()->for($c)->pending()->create();
    $outsider = CommunityMember::factory()->create();

    $this->actingAs($admin);
    foreach ([$a, $b, $a] as $member) {
        $this->post(route('communities.positions.holders.store', [$c, $p]), ['member_id' => $member->id])->assertSessionHasNoErrors();
    }
    foreach ([$pending, $outsider] as $member) {
        $this->post(route('communities.positions.holders.store', [$c, $p]), ['member_id' => $member->id])->assertSessionHasErrors('member_id');
    }

    expect($p->holders()->pluck('community_member_id')->all())->toBe([$a->id, $b->id]);

    $this->delete(route('communities.positions.holders.destroy', [$c, $p, $p->holders()->firstOrFail()]))->assertSessionHasNoErrors();

    expect($p->holders()->pluck('community_member_id')->all())->toBe([$b->id]);
});

it('releases the positions of a member who leaves or is removed', function () {
    [$c, $admin] = structureCommunity();
    $p = makePosition($c, 'Bendahara');
    $leaver = CommunityMember::factory()->for($c)->create();
    $removed = CommunityMember::factory()->for($c)->create();
    $p->holders()->create(['community_member_id' => $leaver->id]);
    $p->holders()->create(['community_member_id' => $removed->id]);

    $this->actingAs($leaver->user)->delete(route('communities.leave', $c));
    $this->actingAs($admin)->delete(route('communities.members.destroy', [$c, $removed]));

    expect($p->holders()->count())->toBe(0);
});

it('hides management from everyone but the community admins', function () {
    [$c] = structureCommunity();
    $p = makePosition($c, 'Ketua');
    $holder = $p->holders()->create(['community_member_id' => CommunityMember::factory()->for($c)->create()->id]);
    $other = makePosition(Community::factory()->create(), 'Ketua lain');
    [, $otherAdmin] = structureCommunity();

    foreach ([CommunityMember::factory()->for($c)->create()->user, $otherAdmin, User::factory()->admin()->create()] as $viewer) {
        $this->actingAs($viewer);
        $this->post(route('communities.positions.store', $c), ['name' => 'X'])->assertNotFound();
        $this->put(route('communities.positions.update', [$c, $p]), ['name' => 'X'])->assertNotFound();
        $this->post(route('communities.positions.move', [$c, $p]), ['direction' => 'up'])->assertNotFound();
        $this->delete(route('communities.positions.destroy', [$c, $p]))->assertNotFound();
        $this->post(route('communities.positions.holders.store', [$c, $p]), ['member_id' => 1])->assertNotFound();
        $this->delete(route('communities.positions.holders.destroy', [$c, $p, $holder]))->assertNotFound();
        $this->getJson(route('communities.positions.member-search', $c))->assertNotFound();
    }

    // A position of another community does not resolve under this one.
    [$c2, $admin2] = structureCommunity();
    $this->actingAs($admin2)->delete(route('communities.positions.destroy', [$c2, $other]))->assertNotFound();

    expect($p->refresh()->name)->toBe('Ketua');
});

it('searches all active members, admins included', function () {
    [$c, $admin] = structureCommunity();
    CommunityMember::factory()->for($c)->for(User::factory()->state(['name' => 'Rizka Amalia']))->create();
    CommunityMember::factory()->for($c)->for(User::factory()->state(['name' => 'Rizki Pending']))->pending()->create();
    $admin->update(['name' => 'Rizal Admin']);

    $this->actingAs($admin)->getJson(route('communities.positions.member-search', [$c, 'q' => 'Riz']))
        ->assertOk()->assertJsonCount(2)->assertJsonFragment(['name' => 'Rizka Amalia'])->assertJsonFragment(['name' => 'Rizal Admin']);
});

it('shows the structure tree to everyone, guests included', function () {
    [$c] = structureCommunity();
    $chair = makePosition($c, 'Ketua Umum', order: 0);
    $head = makePosition($c, 'Kabid Pemrograman', order: 1);
    $staff = makePosition($c, 'Anggota Bidang Pemrograman', $head);
    $holder = CommunityMember::factory()->for($c)->for(User::factory()->state(['name' => 'Zulfahmi']))->create();
    $chair->holders()->create(['community_member_id' => $holder->id]);
    $staff->holders()->create(['community_member_id' => CommunityMember::factory()->for($c)->create()->id]);

    $this->get(route('communities.show', [$c, 'tab' => 'structure']))->assertOk()->assertInertia(fn ($p) => $p
        ->where('tab', 'structure')
        ->has('structure', 2)
        ->where('structure.0.name', 'Ketua Umum')
        ->where('structure.0.holders.0.name', 'Zulfahmi')
        ->where('structure.0.holders.0.can_view_profile', false)
        ->where('structure.1.name', 'Kabid Pemrograman')
        ->has('structure.1.holders', 0)
        ->where('structure.1.children.0.name', 'Anggota Bidang Pemrograman')
        ->has('structure.1.children.0.holders', 1));
});
