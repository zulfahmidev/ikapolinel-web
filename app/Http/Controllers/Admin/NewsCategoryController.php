<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\NewsCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class NewsCategoryController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $categories = NewsCategory::query()
            ->withCount('news')
            ->when($search !== '', fn ($q) => $q->where('name', 'like', '%'.addcslashes($search, '%_\\').'%'))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (NewsCategory $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'news_count' => $category->news_count,
            ]);

        return Inertia::render('admin/news-categories/index', [
            'categories' => $categories,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        NewsCategory::query()->create($this->validated($request));

        return back()->with('success', __('admin.news_categories.created'));
    }

    public function update(Request $request, NewsCategory $newsCategory): RedirectResponse
    {
        $newsCategory->update($this->validated($request, $newsCategory));

        return back()->with('success', __('admin.news_categories.updated'));
    }

    /**
     * News in the category keep existing without a category (FK nullOnDelete).
     */
    public function destroy(NewsCategory $newsCategory): RedirectResponse
    {
        $newsCategory->delete();

        return back()->with('success', __('admin.news_categories.deleted'));
    }

    /**
     * @return array{name: string}
     */
    private function validated(Request $request, ?NewsCategory $category = null): array
    {
        /** @var array{name: string} */
        return $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('news_categories', 'name')->ignore($category?->id)],
        ], attributes: [
            'name' => __('admin.news_categories.name'),
        ]);
    }
}
