<?php

use App\Models\Community;
use App\Models\News;
use App\Models\NewsCategory;

it('lists only published news without any community filter or labels', function () {
    $c = Community::factory()->create();
    News::factory()->published()->create()->syncCommunities([$c->id]);
    News::factory()->published()->create();
    News::factory()->create(['status' => 'draft']);
    News::factory()->published()->create(['published_at' => now()->addDay()]);
    $this->get(route('news.index'))->assertInertia(fn ($p) => $p->component('public/news/index')->has('news.data', 2)
        ->missing('communities')->missing('filters.community')->missing('news.data.0.communities'));
    // The old ?community= parameter is ignored.
    $this->get(route('news.index', ['community' => $c->slug]))->assertInertia(fn ($p) => $p->has('news.data', 2));
});

it('keeps community labels off cards in related news and on the home page', function () {
    $c = Community::factory()->create();
    $news = News::factory()->published()->create();
    News::factory()->published()->create()->syncCommunities([$c->id]);
    $this->get(route('news.show', $news))->assertInertia(fn ($p) => $p->missing('related.0.communities'));
    $this->get(route('home'))->assertInertia(fn ($p) => $p->missing('latestNews.0.communities'));
});

it('404s for draft news detail', fn () => $this->get(route('news.show', News::factory()->create(['status' => 'draft'])))->assertNotFound());

it('filters by category and searches by title', function () {
    $category = NewsCategory::factory()->create();
    News::factory()->published()->for($category, 'category')->create(['title' => 'Wisuda 2026']);
    News::factory()->published()->create(['title' => 'Reuni Akbar']);
    $this->get(route('news.index', ['category' => $category->slug]))->assertInertia(fn ($p) => $p->has('news.data', 1)->where('news.data.0.title', 'Wisuda 2026'));
    $this->get(route('news.index', ['search' => 'reuni']))->assertInertia(fn ($p) => $p->has('news.data', 1)->where('news.data.0.title', 'Reuni Akbar'));
});

it('shows published news with community labels and related news from the same category', function () {
    $category = NewsCategory::factory()->create();
    $c = Community::factory()->create(['name' => 'Komunitas Sipil']);
    $news = News::factory()->published()->for($category, 'category')->create();
    $news->syncCommunities([$c->id]);
    News::factory()->published()->for($category, 'category')->count(4)->create();
    News::factory()->published()->create();
    $this->get(route('news.show', $news))->assertOk()->assertInertia(fn ($p) => $p->component('public/news/show')
        ->where('news.id', $news->id)
        ->where('news.communities.0.name', 'Komunitas Sipil')
        ->has('related', 3));
});

it('hides links to deleted communities on news', function () {
    $c = Community::factory()->create();
    $news = News::factory()->published()->create();
    $news->syncCommunities([$c->id]);
    $c->delete();
    $this->get(route('news.show', $news))->assertInertia(fn ($p) => $p->has('news.communities', 0));
});

it('does not send draft fields such as author email to the public', function () {
    $news = News::factory()->published()->create();
    $this->get(route('news.show', $news))->assertInertia(fn ($p) => $p->missing('news.author_id')->missing('news.status'));
});
