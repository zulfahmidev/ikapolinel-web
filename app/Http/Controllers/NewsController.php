<?php

namespace App\Http\Controllers;

use App\Models\Community;
use App\Models\News;
use App\Models\NewsCategory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NewsController extends Controller
{
    public function index(Request $request): Response
    {
        $category = trim((string) $request->query('category', ''));
        $community = trim((string) $request->query('community', ''));
        $search = trim((string) $request->query('search', ''));

        $news = News::query()
            ->published()
            ->with(['category:id,name,slug', 'communities:id,name,slug'])
            ->when($category !== '', fn (Builder $q) => $q->whereHas('category', fn (Builder $q) => $q->where('slug', $category)))
            ->when($community !== '', fn (Builder $q) => $q->whereHas('communities', fn (Builder $q) => $q->where('slug', $community)))
            ->when($search !== '', fn (Builder $q) => $q->where('title', 'like', '%'.addcslashes($search, '%_\\').'%'))
            ->latest('published_at')
            ->latest('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (News $news) => $news->toCardArray());

        return Inertia::render('public/news/index', [
            'news' => $news,
            'filters' => ['category' => $category, 'community' => $community, 'search' => $search],
            'categories' => NewsCategory::query()->orderBy('name')->get(['name', 'slug'])
                ->map(fn (NewsCategory $c) => ['value' => $c->slug, 'label' => $c->name]),
            'communities' => Community::query()->whereHas('news', fn (Builder $q) => $q->published())->orderBy('name')->get(['name', 'slug'])
                ->map(fn (Community $c) => ['value' => $c->slug, 'label' => $c->name]),
        ]);
    }

    public function show(News $news): Response
    {
        abort_unless($news->isPublished(), 404);

        $news->load(['category:id,name,slug', 'communities:id,name,slug']);

        $related = News::query()
            ->published()
            ->whereKeyNot($news->id)
            ->when($news->news_category_id, fn (Builder $q, int $id) => $q->where('news_category_id', $id))
            ->with(['category:id,name,slug', 'communities:id,name,slug'])
            ->latest('published_at')
            ->limit(3)
            ->get()
            ->map(fn (News $item) => $item->toCardArray());

        return Inertia::render('public/news/show', [
            'news' => [
                ...$news->toCardArray(),
                'content' => $news->content,
                // Absolute share image for Open Graph.
                'share_image_url' => $news->coverUrl() ? url($news->coverUrl()) : null,
            ],
            'related' => $related,
        ]);
    }
}
