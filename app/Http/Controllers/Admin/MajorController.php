<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AuditAction;
use App\Http\Controllers\Controller;
use App\Models\Major;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MajorController extends Controller
{
    public function __construct(private AuditLogger $audit) {}

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $majors = Major::query()
            ->withCount('studyPrograms')
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('name', 'like', "%{$search}%")
                ->orWhere('code', 'like', "%{$search}%")))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Major $major) => [
                'id' => $major->id,
                'name' => $major->name,
                'code' => $major->code,
                'study_programs_count' => $major->study_programs_count,
            ]);

        return Inertia::render('admin/majors/index', [
            'majors' => $majors,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $major = Major::query()->create($this->validated($request));

        $this->audit->log(AuditAction::MajorCreated, $major);

        return back()->with('success', __('admin.majors.created'));
    }

    public function update(Request $request, Major $major): RedirectResponse
    {
        $major->update($this->validated($request, $major));

        if ($fields = $this->audit->changedFields($major)) {
            $this->audit->log(AuditAction::MajorUpdated, $major, ['fields' => $fields]);
        }

        return back()->with('success', __('admin.majors.updated'));
    }

    public function destroy(Major $major): RedirectResponse
    {
        if ($major->studyPrograms()->exists()) {
            return back()->with('error', __('admin.majors.has_study_programs'));
        }

        $major->delete();
        $this->audit->log(AuditAction::MajorDeleted, $major);

        return back()->with('success', __('admin.majors.deleted'));
    }

    /**
     * @return array{name: string, code: string|null}
     */
    private function validated(Request $request, ?Major $major = null): array
    {
        /** @var array{name: string, code: string|null} */
        return $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:majors,name'.($major ? ','.$major->id : '')],
            'code' => ['nullable', 'string', 'max:20'],
        ], attributes: [
            'name' => __('admin.majors.name'),
            'code' => __('admin.majors.code'),
        ]);
    }
}
