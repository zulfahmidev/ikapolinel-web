<?php

use App\Models\AuditLog;
use App\Models\Community;
use App\Models\CommunityCategory;
use App\Models\Event;
use App\Models\News;
use App\Models\NewsCategory;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

it('shows community with its news on the news tab', function () {
    $c = Community::factory()->create();
    News::factory()->published()->create()->syncCommunities([$c->id]);
    $this->get(route('communities.show', [$c, 'tab' => 'news']))->assertInertia(fn ($p) => $p->component('public/communities/show')->has('news.data', 1));
});

it('defaults to the profile tab and ignores unknown tabs', function () {
    $c = Community::factory()->create();
    $this->get(route('communities.show', $c))->assertInertia(fn ($p) => $p->where('tab', 'profile')->where('community.content', $c->content));
    $this->get(route('communities.show', [$c, 'tab' => 'x']))->assertInertia(fn ($p) => $p->where('tab', 'profile'));
});

it('sends the cover and profile photo on community cards', function () {
    Storage::fake('public');
    Community::factory()->create(['cover_path' => 'communities/cover.webp', 'profile_photo_path' => null]);

    $this->get(route('communities.index'))->assertInertia(fn ($p) => $p
        ->where('communities.data.0.cover_url', Storage::disk('public')->url('communities/cover.webp'))
        ->where('communities.data.0.profile_photo_url', null));
});

it('lists communities without drafts and hides deleted ones', function () {
    Community::factory()->count(2)->create();
    Community::factory()->create()->delete();
    $this->get(route('communities.index'))->assertInertia(fn ($p) => $p->component('public/communities/index')->has('communities.data', 2));
});

it('404s for a deleted community', function () {
    $c = Community::factory()->create();
    $c->delete();
    $this->get(route('communities.show', $c->slug))->assertNotFound();
});

it('creates a community with profile photo, cover and sanitized content', function () {
    Storage::fake('public');
    $category = CommunityCategory::factory()->create();
    $this->actingAs(User::factory()->admin()->create())->post(route('admin.communities.store'), [
        'name' => 'Alumni Teknik Sipil', 'community_category_id' => $category->id, 'summary' => 'Ringkas', 'content' => '<h2>Profil</h2><script>x</script>',
        'contact_email' => 'sipil@pnl.ac.id', 'social_links' => ['instagram' => 'https://instagram.com/sipil'],
        'profile_photo' => UploadedFile::fake()->image('p.png', 600, 600), 'cover' => UploadedFile::fake()->image('c.jpg', 1800, 600),
    ])->assertRedirect();
    $c = Community::first();
    expect($c->slug)->toBe('alumni-teknik-sipil')->and($c->community_category_id)->toBe($category->id)->and($c->content)->toBe('<h2>Profil</h2>')
        ->and($c->social_links)->toBe(['instagram' => 'https://instagram.com/sipil'])
        ->and(AuditLog::where('action', 'community.created')->exists())->toBeTrue();
    Storage::disk('public')->assertExists([$c->profile_photo_path, $c->cover_path]);
});

it('updates and deletes communities with audit', function () {
    $c = Community::factory()->for(CommunityCategory::factory(), 'category')->create();
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->put(route('admin.communities.update', $c), [...$c->only('name', 'community_category_id', 'summary', 'content'), 'summary' => 'Baru'])->assertRedirect();
    expect(AuditLog::where('action', 'community.updated')->first()->properties)->toBe(['fields' => ['summary']]);
    $this->actingAs($admin)->delete(route('admin.communities.destroy', $c))->assertRedirect();
    expect(Community::count())->toBe(0)->and(AuditLog::where('action', 'community.deleted')->exists())->toBeTrue();
});

it('renders the admin community pages', function () {
    $c = Community::factory()->create();
    $this->actingAs(User::factory()->admin()->create());
    $this->get(route('admin.communities.index', ['search' => 'a']))->assertOk()->assertInertia(fn ($p) => $p->component('admin/communities/index'));
    $this->get(route('admin.communities.create'))->assertOk()->assertInertia(fn ($p) => $p->component('admin/communities/form'));
    $this->get(route('admin.communities.edit', $c))->assertOk()->assertInertia(fn ($p) => $p->component('admin/communities/form'));
});

it('filters the news tab by search and category, keeping the unfiltered count', function () {
    $c = Community::factory()->create();
    $karier = NewsCategory::factory()->create(['name' => 'Karier']);
    News::factory()->published()->for($karier, 'category')->create(['title' => 'Lowongan Insinyur Sipil'])->syncCommunities([$c->id]);
    News::factory()->published()->for($karier, 'category')->create(['title' => 'Tips Wawancara'])->syncCommunities([$c->id]);
    News::factory()->published()->create(['title' => 'Reuni Insinyur'])->syncCommunities([$c->id]);

    $this->get(route('communities.show', [$c, 'tab' => 'news', 'news_search' => 'insinyur']))
        ->assertInertia(fn ($p) => $p->has('news.data', 2)->where('counts.news', 3)->where('filters.news.search', 'insinyur'));

    $this->get(route('communities.show', [$c, 'tab' => 'news', 'news_search' => 'insinyur', 'news_category' => 'karier']))
        ->assertInertia(fn ($p) => $p->has('news.data', 1)->where('news.data.0.title', 'Lowongan Insinyur Sipil')
            ->where('newsCategories', [['value' => 'karier', 'label' => 'Karier']]));
});

it('filters the events tab by status, location type and search', function () {
    $c = Community::factory()->create();
    $ongoing = Event::factory()->published()->create(['title' => 'Webinar Karier', 'location_type' => 'online', 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    $upcoming = Event::factory()->published()->create(['title' => 'Reuni Akbar', 'location_type' => 'offline', 'starts_at' => now()->addDay(), 'ends_at' => now()->addDay()->addHour()]);
    $past = Event::factory()->published()->create(['title' => 'Reuni Lama', 'location_type' => 'offline', 'starts_at' => now()->subDays(2), 'ends_at' => now()->subDays(2)->addHour()]);
    foreach ([$ongoing, $upcoming, $past] as $event) {
        $event->syncCommunities([$c->id]);
    }

    // No status: upcoming (incl. in progress) first, then past.
    $this->get(route('communities.show', [$c, 'tab' => 'events']))->assertInertia(fn ($p) => $p->has('events.data', 3)
        ->where('events.data.2.id', $past->id)->where('filters.events.status', '')->where('counts.events', 3));
    $this->get(route('communities.show', [$c, 'tab' => 'events', 'events_status' => 'ongoing']))
        ->assertInertia(fn ($p) => $p->has('events.data', 1)->where('events.data.0.id', $ongoing->id));
    $this->get(route('communities.show', [$c, 'tab' => 'events', 'events_status' => 'past']))
        ->assertInertia(fn ($p) => $p->has('events.data', 1)->where('events.data.0.id', $past->id));
    $this->get(route('communities.show', [$c, 'tab' => 'events', 'events_location' => 'offline', 'events_search' => 'reuni']))
        ->assertInertia(fn ($p) => $p->has('events.data', 2)->where('counts.events', 3));
    // Unknown values are ignored.
    $this->get(route('communities.show', [$c, 'tab' => 'events', 'events_status' => 'x', 'events_location' => 'x']))
        ->assertInertia(fn ($p) => $p->has('events.data', 3)->where('filters.events.status', '')->where('filters.events.location', ''));
});
