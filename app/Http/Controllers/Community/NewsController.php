<?php

namespace App\Http\Controllers\Community;

use App\Enums\CommunityPostOrigin;
use App\Enums\ImagePreset;
use App\Http\Controllers\Controller;
use App\Http\Requests\Community\NewsRequest;
use App\Models\Community;
use App\Models\News;
use App\Models\NewsCategory;
use App\Services\ImageUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * News written by community admins from the community page (docs/DESIGN.md
 * 4.4). Only news made in this community can be edited or deleted; site news
 * linked to it can only be unlinked. Everyone else gets 404.
 */
class NewsController extends Controller
{
    public function __construct(private ImageUploadService $images) {}

    public function create(Community $community): Response
    {
        abort_unless(Gate::allows('manage', $community), 404);

        return $this->form($community, null);
    }

    public function store(NewsRequest $request, Community $community): RedirectResponse
    {
        abort_unless(Gate::allows('manage', $community), 404);

        DB::transaction(function () use ($request, $community) {
            $news = new News([
                ...$request->newsData(),
                'author_id' => $request->user()?->id,
            ]);

            if ($cover = $request->file('cover')) {
                $news->cover_path = $this->images->store($cover, ImagePreset::NewsCover);
            }

            $news->save();
            $news->linkToCommunity($community, CommunityPostOrigin::Community);
        });

        return to_route('communities.show', [$community, 'tab' => 'news'])->with('success', 'Berita berhasil dibuat.');
    }

    public function edit(Community $community, News $news): Response
    {
        abort_unless(Gate::allows('managePost', [$community, $news]), 404);

        return $this->form($community, $news);
    }

    public function update(NewsRequest $request, Community $community, News $news): RedirectResponse
    {
        abort_unless(Gate::allows('managePost', [$community, $news]), 404);

        $oldCover = $news->cover_path;

        $news->fill($request->newsData($news));

        if ($cover = $request->file('cover')) {
            $news->cover_path = $this->images->store($cover, ImagePreset::NewsCover);
        } elseif ($request->boolean('remove_cover')) {
            $news->cover_path = null;
        }

        $news->save();

        if ($oldCover !== $news->cover_path) {
            $this->images->delete($oldCover);
        }

        return to_route('communities.show', [$community, 'tab' => 'news'])->with('success', 'Berita berhasil diperbarui.');
    }

    public function destroy(Community $community, News $news): RedirectResponse
    {
        abort_unless(Gate::allows('managePost', [$community, $news]), 404);

        $news->delete();

        return back()->with('success', 'Berita berhasil dihapus.');
    }

    /**
     * Remove site news from this community's page; the news itself stays.
     */
    public function unlink(Community $community, News $news): RedirectResponse
    {
        abort_unless(Gate::allows('unlinkPost', [$community, $news]), 404);

        $news->communities()->detach($community->id);

        return back()->with('success', 'Berita dilepas dari komunitas ini.');
    }

    private function form(Community $community, ?News $news): Response
    {
        return Inertia::render('public/communities/news-form', [
            'community' => ['name' => $community->name, 'slug' => $community->slug],
            'news' => $news ? [
                'slug' => $news->slug,
                'title' => $news->title,
                'excerpt' => $news->excerpt,
                'content' => $news->content,
                'status' => $news->status->value,
                'published_at' => $news->published_at?->format('Y-m-d\TH:i'),
                'news_category_id' => $news->news_category_id,
                'cover_url' => $news->coverUrl(),
            ] : null,
            'categories' => NewsCategory::query()->orderBy('name')->get(['id', 'name'])
                ->map(fn (NewsCategory $c) => ['value' => $c->id, 'label' => $c->name]),
        ]);
    }
}
