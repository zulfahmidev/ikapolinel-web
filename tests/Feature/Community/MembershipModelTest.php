<?php

use App\Enums\CommunityJoinMode;
use App\Enums\CommunityPostOrigin;
use App\Models\Community;
use App\Models\CommunityMember;
use App\Models\News;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

it('treats only active admins as community admins', function () {
    $c = Community::factory()->create();
    $activeAdmin = CommunityMember::factory()->for($c)->admin()->create()->user;
    $pendingAdmin = CommunityMember::factory()->for($c)->admin()->pending()->create()->user;
    $member = CommunityMember::factory()->for($c)->create()->user;

    expect($c->isAdminedBy($activeAdmin))->toBeTrue()
        ->and($c->isAdminedBy($pendingAdmin))->toBeFalse()
        ->and($c->isAdminedBy($member))->toBeFalse()
        ->and($c->isAdminedBy(User::factory()->create()))->toBeFalse()
        ->and($c->isAdminedBy(null))->toBeFalse();
});

it('defaults join_mode to open for new rows', function () {
    expect(Community::factory()->create()->refresh()->join_mode)->toBe(CommunityJoinMode::Open);
});

it('rejects a duplicate membership row', function () {
    $m = CommunityMember::factory()->create();
    CommunityMember::factory()->create(['community_id' => $m->community_id, 'user_id' => $m->user_id]);
})->throws(UniqueConstraintViolationException::class);

it('finds the membership of a user', function () {
    $m = CommunityMember::factory()->create();
    expect($m->community->membershipOf($m->user)?->id)->toBe($m->id)
        ->and($m->community->membershipOf(null))->toBeNull();
});

it('defaults the origin of a community link to site', function () {
    $c = Community::factory()->create();
    $n = News::factory()->create();
    $n->syncCommunities([$c->id]);
    expect($n->originIn($c))->toBe(CommunityPostOrigin::Site)
        ->and($n->originIn(Community::factory()->create()))->toBeNull();
});

it('links a post with community origin', function () {
    $c = Community::factory()->create();
    $n = News::factory()->create();
    $n->linkToCommunity($c, CommunityPostOrigin::Community);
    expect($n->originIn($c))->toBe(CommunityPostOrigin::Community)
        ->and(DB::table('community_posts')->count())->toBe(1);
});

it('keeps origin when the admin panel resyncs communities', function () {
    [$c1, $c2] = Community::factory()->count(2)->create();
    $n = News::factory()->create();
    $n->linkToCommunity($c1, CommunityPostOrigin::Community);
    $n->syncCommunities([$c1->id, $c2->id]);
    expect($n->originIn($c1))->toBe(CommunityPostOrigin::Community)
        ->and($n->originIn($c2))->toBe(CommunityPostOrigin::Site);
});
