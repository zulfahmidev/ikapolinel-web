<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CommunityCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CommunityCategoryController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $categories = CommunityCategory::query()
            ->withCount('communities')
            ->when($search !== '', fn ($q) => $q->where('name', 'like', '%'.addcslashes($search, '%_\\').'%'))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (CommunityCategory $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'communities_count' => $category->communities_count,
            ]);

        return Inertia::render('admin/community-categories/index', [
            'categories' => $categories,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        CommunityCategory::query()->create($this->validated($request));

        return back()->with('success', __('admin.community_categories.created'));
    }

    public function update(Request $request, CommunityCategory $communityCategory): RedirectResponse
    {
        $communityCategory->update($this->validated($request, $communityCategory));

        return back()->with('success', __('admin.community_categories.updated'));
    }

    /**
     * Communities in the category keep existing without a category (FK nullOnDelete).
     */
    public function destroy(CommunityCategory $communityCategory): RedirectResponse
    {
        $communityCategory->delete();

        return back()->with('success', __('admin.community_categories.deleted'));
    }

    /**
     * @return array{name: string}
     */
    private function validated(Request $request, ?CommunityCategory $category = null): array
    {
        /** @var array{name: string} */
        return $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('community_categories', 'name')->ignore($category?->id)],
        ], attributes: [
            'name' => __('admin.community_categories.name'),
        ]);
    }
}
