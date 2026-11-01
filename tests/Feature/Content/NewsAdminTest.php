<?php

use App\Models\AuditLog;
use App\Models\Community;
use App\Models\News;
use App\Models\NewsCategory;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/** Form payload for an existing news item (status as its string value). */
function newsPayload(News $news): array
{
    return [...$news->only('title', 'excerpt', 'content'), 'status' => $news->status->value];
}

it('creates news linked to several communities and audits it', function () {
    [$c1, $c2] = Community::factory()->count(2)->create();
    $this->actingAs(User::factory()->admin()->create())->post(route('admin.news.store'), [
        'title' => 'Berita', 'excerpt' => 'Ringkas', 'content' => '<p>Isi</p><script>x</script>',
        'status' => 'published', 'community_ids' => [$c1->id, $c2->id],
    ])->assertRedirect();
    $news = News::first();
    expect($news->content)->not->toContain('<script')->and($news->published_at)->not->toBeNull()
        ->and($news->communities->pluck('id')->all())->toEqualCanonicalizing([$c1->id, $c2->id])
        ->and(DB::table('community_posts')->where('post_type', 'news')->count())->toBe(2)
        ->and(AuditLog::where('action', 'news.created')->exists())->toBeTrue();
});

it('records only changed field names on update', function () {
    $news = News::factory()->create();
    $this->actingAs(User::factory()->admin()->create())->put(route('admin.news.update', $news), [...newsPayload($news), 'title' => 'Baru'])->assertRedirect();
    expect(AuditLog::where('action', 'news.updated')->first()->properties)->toBe(['fields' => ['title']]);
});

it('rejects duplicate community link', fn () => expect(fn () => DB::table('community_posts')->insert(array_fill(0, 2, ['community_id' => Community::factory()->create()->id, 'post_id' => 1, 'post_type' => 'news'])))->toThrow(QueryException::class));

it('audits publish and unpublish when the status changes', function () {
    $news = News::factory()->create(['status' => 'draft']);
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->put(route('admin.news.update', $news), [...$news->only('title', 'excerpt', 'content'), 'status' => 'published'])->assertRedirect();
    expect($news->fresh()->published_at)->not->toBeNull()
        ->and(AuditLog::where('action', 'news.published')->count())->toBe(1);
    $this->actingAs($admin)->put(route('admin.news.update', $news), [...$news->only('title', 'excerpt', 'content'), 'status' => 'draft'])->assertRedirect();
    expect(AuditLog::where('action', 'news.unpublished')->count())->toBe(1);
});

it('syncs communities on update and records the change', function () {
    [$c1, $c2] = Community::factory()->count(2)->create();
    $news = News::factory()->create();
    $news->syncCommunities([$c1->id]);
    $this->actingAs(User::factory()->admin()->create())->put(route('admin.news.update', $news), [...newsPayload($news), 'community_ids' => [$c2->id]])->assertRedirect();
    expect($news->fresh()->communities->pluck('id')->all())->toBe([$c2->id])
        ->and(AuditLog::where('action', 'news.updated')->first()->properties)->toBe(['fields' => ['communities']]);
});

it('stores a cover image and a category', function () {
    Storage::fake('public');
    $category = NewsCategory::factory()->create();
    $this->actingAs(User::factory()->admin()->create())->post(route('admin.news.store'), [
        'title' => 'Bersampul', 'excerpt' => 'Ringkas', 'content' => '<p>Isi</p>', 'status' => 'draft',
        'news_category_id' => $category->id, 'cover' => UploadedFile::fake()->image('c.jpg', 2000, 1000),
    ])->assertRedirect();
    $news = News::first();
    expect($news->news_category_id)->toBe($category->id)->and($news->published_at)->toBeNull();
    Storage::disk('public')->assertExists($news->cover_path);
});

it('validates required fields in Indonesian', function () {
    $this->actingAs(User::factory()->admin()->create())->post(route('admin.news.store'), ['status' => 'published'])
        ->assertSessionHasErrors(['title', 'excerpt', 'content']);
    expect(session('errors')->first('title'))->toContain('wajib');
});

it('soft deletes news and audits it', function () {
    $news = News::factory()->create();
    $this->actingAs(User::factory()->admin()->create())->delete(route('admin.news.destroy', $news))->assertRedirect();
    expect(News::find($news->id))->toBeNull()->and(News::withTrashed()->find($news->id))->not->toBeNull()
        ->and(AuditLog::where('action', 'news.deleted')->exists())->toBeTrue();
});

it('forbids non-admins from managing news', function () {
    $this->actingAs(User::factory()->create())->get(route('admin.news.index'))->assertForbidden();
    $this->actingAs(User::factory()->create())->post(route('admin.news.store'), [])->assertForbidden();
});

it('renders the admin news pages', function () {
    $news = News::factory()->create();
    $this->actingAs(User::factory()->admin()->create());
    $this->get(route('admin.news.index', ['search' => 'a', 'status' => 'draft']))->assertOk()->assertInertia(fn ($p) => $p->component('admin/news/index'));
    $this->get(route('admin.news.create'))->assertOk()->assertInertia(fn ($p) => $p->component('admin/news/form'));
    $this->get(route('admin.news.edit', $news))->assertOk()->assertInertia(fn ($p) => $p->component('admin/news/form')->where('news.id', $news->id));
});

it('crud news categories with audit', function () {
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->post(route('admin.news-categories.store'), ['name' => 'Kabar Kampus'])->assertRedirect();
    $category = NewsCategory::first();
    expect($category->slug)->toBe('kabar-kampus');
    $this->actingAs($admin)->put(route('admin.news-categories.update', $category), ['name' => 'Kabar Alumni'])->assertRedirect();
    $this->actingAs($admin)->delete(route('admin.news-categories.destroy', $category))->assertRedirect();
    expect(NewsCategory::count())->toBe(0)
        ->and(AuditLog::orderBy('id')->pluck('action')->all())->toBe(['news_category.created', 'news_category.updated', 'news_category.deleted']);
    $this->actingAs($admin)->get(route('admin.news-categories.index'))->assertInertia(fn ($p) => $p->component('admin/news-categories/index'));
});

it('keeps news when its category is deleted', function () {
    $news = News::factory()->for(NewsCategory::factory(), 'category')->create();
    $this->actingAs(User::factory()->admin()->create())->delete(route('admin.news-categories.destroy', $news->news_category_id));
    expect($news->fresh()->news_category_id)->toBeNull();
});

it('shows news counts on the admin dashboard', function () {
    News::factory()->published()->count(2)->create();
    News::factory()->create();
    $this->actingAs(User::factory()->admin()->create())->get(route('admin.dashboard'))
        ->assertInertia(fn ($p) => $p->where('stats.news', 3)->where('stats.news_published', 2));
});

it('does not record published_at when the form sends the same minute back', function () {
    $news = News::factory()->published()->create(['published_at' => '2026-10-18 18:27:43']);
    $this->actingAs(User::factory()->admin()->create())->put(route('admin.news.update', $news), [...newsPayload($news), 'title' => 'Baru', 'published_at' => '2026-10-18T18:27'])->assertRedirect();
    expect(AuditLog::where('action', 'news.updated')->first()->properties)->toBe(['fields' => ['title']])
        ->and($news->fresh()->published_at->format('s'))->toBe('43');
});
