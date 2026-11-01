<?php

use App\Models\AuditLog;
use App\Models\Community;
use App\Models\News;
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
    $this->actingAs(User::factory()->admin()->create())->post(route('admin.communities.store'), [
        'name' => 'Alumni Teknik Sipil', 'summary' => 'Ringkas', 'content' => '<h2>Profil</h2><script>x</script>',
        'contact_email' => 'sipil@pnl.ac.id', 'social_links' => ['instagram' => 'https://instagram.com/sipil'],
        'profile_photo' => UploadedFile::fake()->image('p.png', 600, 600), 'cover' => UploadedFile::fake()->image('c.jpg', 1800, 600),
    ])->assertRedirect();
    $c = Community::first();
    expect($c->slug)->toBe('alumni-teknik-sipil')->and($c->content)->toBe('<h2>Profil</h2>')
        ->and($c->social_links)->toBe(['instagram' => 'https://instagram.com/sipil'])
        ->and(AuditLog::where('action', 'community.created')->exists())->toBeTrue();
    Storage::disk('public')->assertExists([$c->profile_photo_path, $c->cover_path]);
});

it('updates and deletes communities with audit', function () {
    $c = Community::factory()->create();
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->put(route('admin.communities.update', $c), [...$c->only('name', 'summary', 'content'), 'summary' => 'Baru'])->assertRedirect();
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
