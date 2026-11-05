<?php

use App\Enums\CommunityPostOrigin;
use App\Models\Community;
use App\Models\CommunityMember;
use App\Models\Event;
use App\Models\News;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

it('lets only verified alumni without a row join', function () {
    $c = Community::factory()->create();
    $alumni = User::factory()->verifiedAlumni()->create();
    $plain = User::factory()->create();
    $member = CommunityMember::factory()->for($c)->create()->user;

    expect(Gate::forUser($alumni)->allows('join', $c))->toBeTrue()
        ->and(Gate::forUser($plain)->allows('join', $c))->toBeFalse()
        ->and(Gate::forUser($member)->allows('join', $c))->toBeFalse();
});

it('lets a member or applicant leave', function () {
    $c = Community::factory()->create();
    $member = CommunityMember::factory()->for($c)->create()->user;
    $applicant = CommunityMember::factory()->for($c)->pending()->create()->user;

    expect(Gate::forUser($member)->allows('leave', $c))->toBeTrue()
        ->and(Gate::forUser($applicant)->allows('leave', $c))->toBeTrue()
        ->and(Gate::forUser(User::factory()->create())->allows('leave', $c))->toBeFalse();
});

it('limits manage to active admins of that community', function () {
    [$c1, $c2] = Community::factory()->count(2)->create();
    $admin = CommunityMember::factory()->for($c1)->admin()->create()->user;

    expect(Gate::forUser($admin)->allows('manage', $c1))->toBeTrue()
        ->and(Gate::forUser($admin)->allows('manage', $c2))->toBeFalse()
        ->and(Gate::forUser(User::factory()->admin()->create())->allows('manage', $c1))->toBeFalse();
});

it('limits managePost to posts with community origin in that community', function () {
    [$c1, $c2] = Community::factory()->count(2)->create();
    $admin = CommunityMember::factory()->for($c1)->admin()->create()->user;
    $own = News::factory()->create();
    $own->linkToCommunity($c1, CommunityPostOrigin::Community);
    $site = Event::factory()->create();
    $site->syncCommunities([$c1->id]);
    $other = News::factory()->create();
    $other->linkToCommunity($c2, CommunityPostOrigin::Community);

    $gate = Gate::forUser($admin);
    expect($gate->allows('managePost', [$c1, $own]))->toBeTrue()
        ->and($gate->allows('managePost', [$c1, $site]))->toBeFalse()
        ->and($gate->allows('managePost', [$c1, $other]))->toBeFalse();
});

it('lets admins unlink site-origin posts but not community-origin posts', function () {
    $c = Community::factory()->create();
    $admin = CommunityMember::factory()->for($c)->admin()->create()->user;
    $own = News::factory()->create();
    $own->linkToCommunity($c, CommunityPostOrigin::Community);
    $site = News::factory()->create();
    $site->syncCommunities([$c->id]);
    $unlinked = News::factory()->create();

    $gate = Gate::forUser($admin);
    expect($gate->allows('unlinkPost', [$c, $site]))->toBeTrue()
        ->and($gate->allows('unlinkPost', [$c, $own]))->toBeFalse()
        ->and($gate->allows('unlinkPost', [$c, $unlinked]))->toBeFalse();
});

it('lets admins remove only rows of their community', function () {
    [$c1, $c2] = Community::factory()->count(2)->create();
    $admin = CommunityMember::factory()->for($c1)->admin()->create()->user;
    $mine = CommunityMember::factory()->for($c1)->create();
    $theirs = CommunityMember::factory()->for($c2)->create();

    $gate = Gate::forUser($admin);
    expect($gate->allows('removeMember', [$c1, $mine]))->toBeTrue()
        ->and($gate->allows('removeMember', [$c1, $theirs]))->toBeFalse()
        ->and(Gate::forUser($mine->user)->allows('removeMember', [$c1, $mine]))->toBeFalse();
});
