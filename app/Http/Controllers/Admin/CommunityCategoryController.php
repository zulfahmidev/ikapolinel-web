<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AuditAction;
use App\Http\Controllers\Controller;
use App\Models\CommunityCategory;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CommunityCategoryController extends Controller
{
    public function __construct(private AuditLogger $audit) {}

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
        $category = CommunityCategory::query()->create($this->validated($request));

        $this->audit->log(AuditAction::CommunityCategoryCreated, $category);

        return back()->with('success', __('admin.community_categories.created'));
    }

    public function update(Request $request, CommunityCategory $communityCategory): RedirectResponse
    {
        $communityCategory->update($this->validated($request, $communityCategory));

        if ($fields = $this->audit->changedFields($communityCategory)) {
            $this->audit->log(AuditAction::CommunityCategoryUpdated, $communityCategory, ['fields' => $fields]);
        }

        return back()->with('success', __('admin.community_categories.updated'));
    }

    /**
     * Communities in the category keep existing without a category (FK nullOnDelete).
     */
    public function destroy(CommunityCategory $communityCategory): RedirectResponse
    {
        $communityCategory->delete();
        $this->audit->log(AuditAction::CommunityCategoryDeleted, $communityCategory);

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
