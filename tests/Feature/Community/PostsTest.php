<?php

use App\Enums\CommunityPostOrigin;
use App\Models\Community;
use App\Models\CommunityMember;
use App\Models\Event;
use App\Models\News;
use App\Models\User;
use Illuminate\Support\Facades\DB;

function communityAdminOf(Community $c): User
{
    return CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->admin()->create()->user;
}

function communityNewsPayload(array $overrides = []): array
{
    return [
        'title' => 'Reuni Akbar Sipil', 'excerpt' => 'Ringkasan', 'content' => '<p>Isi</p>', 'status' => 'published',
        ...$overrides,
    ];
}

function communityEventPayload(array $overrides = []): array
{
    return [
        'title' => 'Temu Alumni', 'description' => '<p>Acara</p>', 'starts_at' => now()->addDay()->format('Y-m-d H:i'),
        'ends_at' => now()->addDay()->addHours(2)->format('Y-m-d H:i'), 'location_type' => 'offline',
        'location_name' => 'Aula', 'status' => 'published',
        ...$overrides,
    ];
}

it('creates news with community origin linked only to that community', function () {
    $c = Community::factory()->create();
    $other = Community::factory()->create();
    $admin = communityAdminOf($c);

    $this->actingAs($admin)->post(route('communities.news.store', $c), communityNewsPayload(['community_ids' => [$other->id], 'slug' => 'custom-slug']))
        ->assertRedirect(route('communities.show', [$c, 'tab' => 'news']));

    $news = News::sole();
    expect($news->originIn($c))->toBe(CommunityPostOrigin::Community)
        ->and($news->originIn($other))->toBeNull()
        ->and($news->slug)->toBe('reuni-akbar-sipil')
        ->and($news->author_id)->toBe($admin->id)
        ->and($news->isPublished())->toBeTrue();
});

it('sanitizes news content', function () {
    $c = Community::factory()->create();

    $this->actingAs(communityAdminOf($c))->post(route('communities.news.store', $c), communityNewsPayload(['content' => '<p>Isi</p><script>x</script>']));

    expect(News::sole()->content)->toBe('<p>Isi</p>');
});

it('creates events with the same rules', function () {
    $c = Community::factory()->create();
    $admin = communityAdminOf($c);

    $this->actingAs($admin)->post(route('communities.events.store', $c), communityEventPayload(['description' => '<p>Acara</p><script>x</script>']))
        ->assertRedirect(route('communities.show', [$c, 'tab' => 'events']));

    $event = Event::sole();
    expect($event->originIn($c))->toBe(CommunityPostOrigin::Community)
        ->and($event->description)->toBe('<p>Acara</p>')
        ->and($event->created_by)->toBe($admin->id);
});

it('updates and deletes only community-origin posts of that community', function () {
    [$c, $other] = Community::factory()->count(2)->create();
    $admin = communityAdminOf($c);
    $own = News::factory()->published()->create();
    $own->linkToCommunity($c, CommunityPostOrigin::Community);
    $site = News::factory()->published()->create();
    $site->syncCommunities([$c->id]);
    $foreign = News::factory()->published()->create();
    $foreign->linkToCommunity($other, CommunityPostOrigin::Community);

    $this->actingAs($admin);
    $this->get(route('communities.news.edit', [$c, $own]))->assertOk();
    $this->put(route('communities.news.update', [$c, $own]), communityNewsPayload(['title' => 'Judul baru']))->assertRedirect();
    expect($own->refresh()->title)->toBe('Judul baru');

    $this->get(route('communities.news.edit', [$c, $site]))->assertNotFound();
    $this->put(route('communities.news.update', [$c, $site]), communityNewsPayload())->assertNotFound();
    $this->delete(route('communities.news.destroy', [$c, $site]))->assertNotFound();
    $this->put(route('communities.news.update', [$c, $foreign]), communityNewsPayload())->assertNotFound();
    $this->delete(route('communities.news.destroy', [$c, $foreign]))->assertNotFound();

    $this->delete(route('communities.news.destroy', [$c, $own]))->assertRedirect();
    expect(News::find($own->id))->toBeNull()->and(News::find($site->id))->not->toBeNull()->and(News::find($foreign->id))->not->toBeNull();
});

it('unlinks site-origin news without deleting it', function () {
    [$c, $b] = Community::factory()->count(2)->create();
    $site = News::factory()->published()->create();
    $site->syncCommunities([$c->id, $b->id]);

    $this->actingAs(communityAdminOf($c))->delete(route('communities.news.unlink', [$c, $site]))->assertRedirect();

    expect(News::find($site->id))->not->toBeNull()
        ->and($site->originIn($c))->toBeNull()
        ->and($site->originIn($b))->toBe(CommunityPostOrigin::Site);
});

it('unlinks site-origin events', function () {
    $c = Community::factory()->create();
    $event = Event::factory()->published()->create();
    $event->syncCommunities([$c->id]);

    $this->actingAs(communityAdminOf($c))->delete(route('communities.events.unlink', [$c, $event]))->assertRedirect();

    expect(Event::find($event->id))->not->toBeNull()->and($event->originIn($c))->toBeNull();
});

it('refuses to unlink own news', function () {
    $c = Community::factory()->create();
    $own = News::factory()->published()->create();
    $own->linkToCommunity($c, CommunityPostOrigin::Community);

    $this->actingAs(communityAdminOf($c))->delete(route('communities.news.unlink', [$c, $own]))->assertNotFound();

    expect($own->originIn($c))->toBe(CommunityPostOrigin::Community);
});

it('shows drafts and future-dated posts only to the community admin', function () {
    $c = Community::factory()->create();
    $admin = communityAdminOf($c);
    $draft = News::factory()->create(['status' => 'draft']);
    $future = News::factory()->create(['status' => 'published', 'published_at' => now()->addDay()]);
    $live = News::factory()->published()->create();
    foreach ([$draft, $future, $live] as $n) {
        $n->linkToCommunity($c, CommunityPostOrigin::Community);
    }
    $draftEvent = Event::factory()->create(['status' => 'draft']);
    $draftEvent->linkToCommunity($c, CommunityPostOrigin::Community);

    $this->actingAs($admin)->get(route('communities.show', [$c, 'tab' => 'news']))->assertInertia(fn ($p) => $p
        ->has('news.data', 3)
        ->where('news.data', fn ($rows) => collect($rows)->firstWhere('id', $draft->id)['is_draft'] === true
            && collect($rows)->firstWhere('id', $live->id)['is_draft'] === false
            && collect($rows)->firstWhere('id', $live->id)['can_edit'] === true)
        ->has('events.data', 1)
        ->where('counts.news', 1)
        ->where('counts.events', 0));

    $this->actingAs(User::factory()->verifiedAlumni()->create())->get(route('communities.show', [$c, 'tab' => 'news']))
        ->assertInertia(fn ($p) => $p->has('news.data', 1)->has('events.data', 0)
            ->where('news.data.0.can_edit', false)->where('news.data.0.can_unlink', false));
});

it('marks site-origin cards as unlinkable for the community admin', function () {
    $c = Community::factory()->create();
    $site = News::factory()->published()->create();
    $site->syncCommunities([$c->id]);

    $this->actingAs(communityAdminOf($c))->get(route('communities.show', [$c, 'tab' => 'news']))
        ->assertInertia(fn ($p) => $p->where('news.data.0.can_edit', false)->where('news.data.0.can_unlink', true));
});

it('forbids members, other community admins and guests', function () {
    $c = Community::factory()->create();
    $own = News::factory()->published()->create();
    $own->linkToCommunity($c, CommunityPostOrigin::Community);
    $member = CommunityMember::factory()->for($c)->create()->user;
    $otherAdmin = communityAdminOf(Community::factory()->create());

    foreach ([$member, $otherAdmin, User::factory()->admin()->create()] as $user) {
        $this->actingAs($user);
        $this->get(route('communities.news.create', $c))->assertNotFound();
        $this->post(route('communities.news.store', $c), communityNewsPayload())->assertNotFound();
        $this->post(route('communities.events.store', $c), communityEventPayload())->assertNotFound();
        $this->delete(route('communities.news.destroy', [$c, $own]))->assertNotFound();
    }
    auth()->logout();
    $this->post(route('communities.news.store', $c), communityNewsPayload())->assertRedirect(route('login'));

    expect(News::count())->toBe(1);
});

it('keeps origin when a site admin edits community news in the admin panel', function () {
    $c = Community::factory()->create();
    $own = News::factory()->published()->create();
    $own->linkToCommunity($c, CommunityPostOrigin::Community);

    $this->actingAs(User::factory()->admin()->create())->put(route('admin.news.update', $own), communityNewsPayload([
        'title' => 'Disunting admin', 'community_ids' => [$c->id],
    ]))->assertSessionHasNoErrors();

    expect($own->refresh()->title)->toBe('Disunting admin')->and($own->originIn($c))->toBe(CommunityPostOrigin::Community)
        ->and(DB::table('community_posts')->count())->toBe(1);
});

it('404s posts routes for deleted communities', function () {
    $c = Community::factory()->create();
    $admin = communityAdminOf($c);
    $c->delete();

    $this->actingAs($admin)->get(route('communities.news.create', $c->slug))->assertNotFound();
});

it('hides site-origin drafts from the community admin', function () {
    $c = Community::factory()->create();
    $siteDraft = News::factory()->create(['status' => 'draft']);
    $siteDraft->syncCommunities([$c->id]);
    $siteDraftEvent = Event::factory()->create(['status' => 'draft']);
    $siteDraftEvent->syncCommunities([$c->id]);

    $this->actingAs(communityAdminOf($c))->get(route('communities.show', [$c, 'tab' => 'news']))
        ->assertInertia(fn ($p) => $p->has('news.data', 0)->has('events.data', 0));
});

it('404s non-admins even when the payload is invalid', function () {
    $c = Community::factory()->create();
    $own = News::factory()->published()->create();
    $own->linkToCommunity($c, CommunityPostOrigin::Community);
    $event = Event::factory()->published()->create();
    $event->linkToCommunity($c, CommunityPostOrigin::Community);
    $this->actingAs(CommunityMember::factory()->for($c)->create()->user);

    $this->post(route('communities.news.store', $c), [])->assertNotFound();
    $this->put(route('communities.news.update', [$c, $own]), [])->assertNotFound();
    $this->post(route('communities.events.store', $c), [])->assertNotFound();
    $this->put(route('communities.events.update', [$c, $event]), [])->assertNotFound();
    $this->put(route('communities.settings.profile', $c), [])->assertNotFound();
});

it('marks scheduled news separately from drafts for the community admin', function () {
    $c = Community::factory()->create();
    $draft = News::factory()->create(['status' => 'draft']);
    $scheduled = News::factory()->create(['status' => 'published', 'published_at' => now()->addDay()]);
    foreach ([$draft, $scheduled] as $n) {
        $n->linkToCommunity($c, CommunityPostOrigin::Community);
    }

    $this->actingAs(communityAdminOf($c))->get(route('communities.show', [$c, 'tab' => 'news']))
        ->assertInertia(fn ($p) => $p->where('news.data', fn ($rows) => collect($rows)->firstWhere('id', $draft->id)['is_draft'] === true
            && collect($rows)->firstWhere('id', $draft->id)['is_scheduled'] === false
            && collect($rows)->firstWhere('id', $scheduled->id)['is_draft'] === false
            && collect($rows)->firstWhere('id', $scheduled->id)['is_scheduled'] === true));
});
