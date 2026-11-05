<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StudyLevel;
use App\Http\Controllers\Controller;
use App\Models\Major;
use App\Models\StudyProgram;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StudyProgramController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $status = (string) $request->query('status', '');
        $majorId = $request->integer('major_id') ?: null;

        $programs = StudyProgram::query()
            ->with('major:id,name')
            ->when($search !== '', fn ($q) => $q->where('name', 'like', "%{$search}%"))
            ->when($majorId, fn ($q, int $id) => $q->where('major_id', $id))
            ->when($status === 'active', fn ($q) => $q->where('is_active', true))
            ->when($status === 'inactive', fn ($q) => $q->where('is_active', false))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (StudyProgram $program) => [
                'id' => $program->id,
                'major_id' => $program->major_id,
                'major_name' => $program->major->name,
                'name' => $program->name,
                'level' => $program->level->value,
                'is_active' => $program->is_active,
            ]);

        return Inertia::render('admin/study-programs/index', [
            'studyPrograms' => $programs,
            'majors' => Major::query()->orderBy('name')->get(['id', 'name'])
                ->map(fn (Major $major) => ['value' => $major->id, 'label' => $major->name]),
            'levels' => array_map(fn (StudyLevel $level) => $level->value, StudyLevel::cases()),
            'filters' => ['search' => $search, 'status' => $status, 'major_id' => $majorId],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        StudyProgram::query()->create($this->validated($request));

        return back()->with('success', __('admin.study_programs.created'));
    }

    public function update(Request $request, StudyProgram $studyProgram): RedirectResponse
    {
        $studyProgram->update($this->validated($request));

        return back()->with('success', __('admin.study_programs.updated'));
    }

    public function destroy(StudyProgram $studyProgram): RedirectResponse
    {
        $studyProgram->delete();

        return back()->with('success', __('admin.study_programs.deleted'));
    }

    /**
     * @return array{major_id: int, name: string, level: string, is_active: bool}
     */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'major_id' => ['required', 'integer', 'exists:majors,id'],
            'name' => ['required', 'string', 'max:255'],
            'level' => ['required', Rule::enum(StudyLevel::class)],
            'is_active' => ['boolean'],
        ], attributes: [
            'major_id' => __('admin.study_programs.major'),
            'name' => __('admin.study_programs.name'),
            'level' => __('admin.study_programs.level'),
        ]);

        return [
            'major_id' => (int) $data['major_id'],
            'name' => $data['name'],
            'level' => $data['level'],
            'is_active' => (bool) ($data['is_active'] ?? false),
        ];
    }
}
