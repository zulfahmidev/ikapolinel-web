<?php

use App\Models\AuditLog;
use App\Models\Community;
use App\Models\Event;
use App\Models\News;
use App\Models\User;
use Illuminate\Support\Facades\DB;

// Review Focus #3
it('keeps an in-progress event in upcoming', function () {
    Event::factory()->published()->create(['starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    Event::factory()->published()->create(['starts_at' => now()->subDays(2), 'ends_at' => now()->subDay()]);
    $this->get(route('events.index'))->assertInertia(fn ($p) => $p->component('public/events/index')->has('events.data', 1));
    $this->get(route('events.index', ['status' => 'past']))->assertInertia(fn ($p) => $p->has('events.data', 1));
});

it('filters events by status', function () {
    $ongoing = Event::factory()->published()->create(['starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    $upcoming = Event::factory()->published()->create(['starts_at' => now()->addDay(), 'ends_at' => now()->addDay()->addHour()]);
    $past = Event::factory()->published()->create(['starts_at' => now()->subDays(2), 'ends_at' => now()->subDay()]);

    $this->get(route('events.index'))->assertInertia(fn ($p) => $p->has('events.data', 2)
        ->where('events.data.0.id', $ongoing->id)->where('events.data.1.id', $upcoming->id)->where('filters.status', 'upcoming'));
    $this->get(route('events.index', ['status' => 'ongoing']))->assertInertia(fn ($p) => $p->has('events.data', 1)
        ->where('events.data.0.id', $ongoing->id));
    $this->get(route('events.index', ['status' => 'past']))->assertInertia(fn ($p) => $p->has('events.data', 1)
        ->where('events.data.0.id', $past->id));
    // Unknown values fall back to the default.
    $this->get(route('events.index', ['status' => 'x']))->assertInertia(fn ($p) => $p->has('events.data', 2)->where('filters.status', 'upcoming'));
    $this->get(route('events.index', ['status' => 'ongoing']))->assertInertia(fn ($p) => $p->where('filters.status', 'ongoing'));
});

it('filters events by location type', function () {
    $online = Event::factory()->published()->create(['location_type' => 'online', 'starts_at' => now()->addDay(), 'ends_at' => now()->addDay()->addHour()]);
    Event::factory()->published()->create(['location_type' => 'offline', 'starts_at' => now()->addDay(), 'ends_at' => now()->addDay()->addHour()]);

    $this->get(route('events.index', ['location' => 'online']))->assertInertia(fn ($p) => $p
        ->has('events.data', 1)
        ->where('events.data.0.id', $online->id)
        ->where('filters.location', 'online')
        ->where('locationTypes.1', ['value' => 'online', 'label' => 'Daring']));
    $this->get(route('events.index', ['location' => 'x']))->assertInertia(fn ($p) => $p->has('events.data', 2)->where('filters.location', ''));
});

it('links events to communities and shows them on the events tab', function () {
    $c = Community::factory()->create();
    $this->actingAs(User::factory()->admin()->create())->post(route('admin.events.store'), [
        'title' => 'Temu Alumni', 'description' => '<p>x</p>', 'starts_at' => now()->addDay()->format('Y-m-d\TH:i'),
        'ends_at' => now()->addDays(2)->format('Y-m-d\TH:i'), 'location_type' => 'offline', 'status' => 'published', 'community_ids' => [$c->id],
    ])->assertRedirect();
    expect(DB::table('community_posts')->where('post_type', 'event')->count())->toBe(1);
    $this->get(route('communities.show', [$c, 'tab' => 'events']))->assertInertia(fn ($p) => $p->has('events.data', 1));
});

it('does not confuse news and event with the same id', function () {
    $c = Community::factory()->create();
    $news = News::factory()->published()->create();
    $event = Event::factory()->published()->create(['id' => $news->id]);
    $event->syncCommunities([$c->id]);
    expect($c->news()->count())->toBe(0)->and($c->events()->count())->toBe(1);
});

it('validates ends_at after starts_at', fn () => $this->actingAs(User::factory()->admin()->create())
    ->post(route('admin.events.store'), ['title' => 'x', 'description' => 'x', 'location_type' => 'online', 'status' => 'draft', 'starts_at' => '2026-12-02T10:00', 'ends_at' => '2026-12-01T10:00'])
    ->assertSessionHasErrors('ends_at'));

it('orders the community events tab upcoming first then past', function () {
    $c = Community::factory()->create();
    $later = Event::factory()->published()->create(['starts_at' => now()->addDays(5), 'ends_at' => now()->addDays(5)->addHours(2)]);
    $soon = Event::factory()->published()->create(['starts_at' => now()->addDay(), 'ends_at' => now()->addDay()->addHours(2)]);
    $old = Event::factory()->published()->create(['starts_at' => now()->subDays(10), 'ends_at' => now()->subDays(10)->addHours(2)]);
    $recent = Event::factory()->published()->create(['starts_at' => now()->subDays(2), 'ends_at' => now()->subDays(2)->addHours(2)]);
    $draft = Event::factory()->create();
    foreach ([$later, $soon, $old, $recent, $draft] as $e) {
        $e->syncCommunities([$c->id]);
    }
    $this->get(route('communities.show', [$c, 'tab' => 'events']))->assertInertia(fn ($p) => $p->has('events.data', 4)
        ->where('events.data.0.id', $soon->id)->where('events.data.1.id', $later->id)
        ->where('events.data.2.id', $recent->id)->where('events.data.3.id', $old->id));
});

it('orders upcoming ascending and searches, without community filter or labels', function () {
    $c = Community::factory()->create();
    $b = Event::factory()->published()->create(['title' => 'Bakti Sosial', 'starts_at' => now()->addDays(3), 'ends_at' => now()->addDays(3)->addHour()]);
    $a = Event::factory()->published()->create(['title' => 'Reuni Akbar', 'starts_at' => now()->addDay(), 'ends_at' => now()->addDay()->addHour()]);
    $a->syncCommunities([$c->id]);
    $this->get(route('events.index'))->assertInertia(fn ($p) => $p->where('events.data.0.id', $a->id)->where('events.data.1.id', $b->id)->where('filters.status', 'upcoming'));
    $this->get(route('events.index'))->assertInertia(fn ($p) => $p->missing('communities')->missing('filters.community')->missing('events.data.0.communities'));
    // The old ?community= parameter is ignored.
    $this->get(route('events.index', ['community' => $c->slug]))->assertInertia(fn ($p) => $p->has('events.data', 2));
    $this->get(route('communities.show', [$c, 'tab' => 'events']))->assertInertia(fn ($p) => $p->has('events.data', 1)->missing('events.data.0.communities'));
    $this->get(route('events.index', ['search' => 'bakti']))->assertInertia(fn ($p) => $p->has('events.data', 1)->where('events.data.0.id', $b->id));
});

it('shows a published event and 404s for drafts', function () {
    $event = Event::factory()->published()->create(['registration_url' => 'https://daftar.example']);
    $this->get(route('events.show', $event))->assertOk()->assertInertia(fn ($p) => $p->component('public/events/show')
        ->where('event.registration_url', 'https://daftar.example')->missing('event.status'));
    $this->get(route('events.show', Event::factory()->create()))->assertNotFound();
});

it('sanitizes the description and audits create, update and publish', function () {
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->post(route('admin.events.store'), [
        'title' => 'Acara', 'description' => '<p>Isi</p><script>x</script>', 'location_type' => 'online', 'online_url' => 'https://meet.example/abc',
        'status' => 'draft', 'starts_at' => '2026-12-01T10:00', 'ends_at' => '2026-12-01T12:00',
    ])->assertRedirect();
    $event = Event::first();
    expect($event->description)->toBe('<p>Isi</p>')->and($event->starts_at->format('Y-m-d H:i'))->toBe('2026-12-01 10:00');
    $this->actingAs($admin)->put(route('admin.events.update', $event), [
        'title' => 'Acara Baru', 'description' => '<p>Isi</p>', 'location_type' => 'online', 'online_url' => 'https://meet.example/abc',
        'status' => 'published', 'starts_at' => '2026-12-01T10:00', 'ends_at' => '2026-12-01T12:00',
    ])->assertRedirect();
    expect(AuditLog::orderBy('id')->pluck('action')->all())->toBe(['event.created', 'event.published', 'event.updated'])
        ->and(AuditLog::where('action', 'event.updated')->first()->properties)->toBe(['fields' => ['title']]);
});

it('soft deletes events and cleans links on force delete', function () {
    $c = Community::factory()->create();
    $event = Event::factory()->published()->create();
    $event->syncCommunities([$c->id]);
    $this->actingAs(User::factory()->admin()->create())->delete(route('admin.events.destroy', $event))->assertRedirect();
    expect(AuditLog::where('action', 'event.deleted')->exists())->toBeTrue();
    Event::withTrashed()->find($event->id)->forceDelete();
    expect(DB::table('community_posts')->where('post_type', 'event')->exists())->toBeFalse();
});

it('renders the admin event pages and forbids non-admins', function () {
    $event = Event::factory()->create();
    $this->actingAs(User::factory()->create())->get(route('admin.events.index'))->assertForbidden();
    $this->actingAs(User::factory()->admin()->create());
    $this->get(route('admin.events.index', ['search' => 'a', 'status' => 'draft', 'tab' => 'past']))->assertOk()->assertInertia(fn ($p) => $p->component('admin/events/index'));
    $this->get(route('admin.events.create'))->assertOk()->assertInertia(fn ($p) => $p->component('admin/events/form'));
    $this->get(route('admin.events.edit', $event))->assertOk()->assertInertia(fn ($p) => $p->component('admin/events/form')->where('event.id', $event->id));
});
