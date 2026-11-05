<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ImagePreset;
use App\Enums\PublishStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\NewsRequest;
use App\Models\Community;
use App\Models\News;
use App\Models\NewsCategory;
use App\Services\ImageUploadService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class NewsController extends Controller
{
    public function __construct(private ImageUploadService $images) {}

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::enum(PublishStatus::class)],
            'category' => ['nullable', 'integer'],
        ]);
        $search = trim((string) ($filters['search'] ?? ''));

        $news = News::query()
            ->with('category:id,name')
            ->withCount('communities')
            ->when($search !== '', fn (Builder $q) => $q->where('title', 'like', '%'.addcslashes($search, '%_\\').'%'))
            ->when($filters['status'] ?? null, fn (Builder $q, string $status) => $q->where('status', $status))
            ->when($filters['category'] ?? null, fn (Builder $q, int|string $id) => $q->where('news_category_id', $id))
            ->latest('updated_at')
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (News $news) => [
                'id' => $news->id,
                'title' => $news->title,
                'slug' => $news->slug,
                'status' => $news->status->value,
                'is_live' => $news->isPublished(),
                'published_at' => $news->published_at?->toIso8601String(),
                'updated_at' => $news->updated_at?->toIso8601String(),
                'category' => $news->category?->name,
                'communities_count' => $news->communities_count,
            ]);

        return Inertia::render('admin/news/index', [
            'news' => $news,
            'filters' => [
                'search' => $search,
                'status' => $filters['status'] ?? null,
                'category' => isset($filters['category']) ? (int) $filters['category'] : null,
            ],
            'categories' => $this->categoryOptions(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/news/form', [
            'news' => null,
            ...$this->formOptions(),
        ]);
    }

    public function store(NewsRequest $request): RedirectResponse
    {
        $news = DB::transaction(function () use ($request) {
            $news = new News([
                ...$request->newsData(),
                'author_id' => $request->user()?->id,
            ]);

            if ($cover = $request->file('cover')) {
                $news->cover_path = $this->images->store($cover, ImagePreset::NewsCover);
            }

            $news->save();
            $news->syncCommunities($request->communityIds());

            return $news;
        });

        return to_route('admin.news.edit', $news)->with('success', 'Berita berhasil dibuat.');
    }

    public function edit(News $news): Response
    {
        $news->load('communities:id');

        return Inertia::render('admin/news/form', [
            'news' => [
                'id' => $news->id,
                'title' => $news->title,
                'slug' => $news->slug,
                'excerpt' => $news->excerpt,
                'content' => $news->content,
                'status' => $news->status->value,
                'published_at' => $news->published_at?->format('Y-m-d\TH:i'),
                'news_category_id' => $news->news_category_id,
                'community_ids' => $news->communities->pluck('id')->all(),
                'cover_url' => $news->coverUrl(),
                'is_live' => $news->isPublished(),
            ],
            ...$this->formOptions(),
        ]);
    }

    public function update(NewsRequest $request, News $news): RedirectResponse
    {
        $oldCover = $news->cover_path;

        DB::transaction(function () use ($request, $news) {
            $news->fill($request->newsData($news));

            if ($cover = $request->file('cover')) {
                $news->cover_path = $this->images->store($cover, ImagePreset::NewsCover);
            } elseif ($request->boolean('remove_cover')) {
                $news->cover_path = null;
            }

            $news->save();
            $news->syncCommunities($request->communityIds());
        });

        if ($oldCover !== $news->cover_path) {
            $this->images->delete($oldCover);
        }

        return back()->with('success', 'Berita berhasil diperbarui.');
    }

    public function destroy(News $news): RedirectResponse
    {
        $news->delete();

        return to_route('admin.news.index')->with('success', 'Berita berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'categories' => $this->categoryOptions(),
            'communities' => Community::query()->orderBy('name')->get(['id', 'name'])
                ->map(fn (Community $c) => ['value' => $c->id, 'label' => $c->name]),
        ];
    }

    /**
     * @return Collection<int, array{value: int, label: string}>
     */
    private function categoryOptions()
    {
        return NewsCategory::query()->orderBy('name')->get(['id', 'name'])
            ->map(fn (NewsCategory $c) => ['value' => $c->id, 'label' => $c->name]);
    }
}
