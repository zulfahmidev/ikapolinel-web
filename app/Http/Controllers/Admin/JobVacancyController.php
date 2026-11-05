<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AuditAction;
use App\Enums\EmploymentType;
use App\Enums\ImagePreset;
use App\Enums\JobStatus;
use App\Enums\WorkArrangement;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\JobVacancyRequest;
use App\Models\JobVacancy;
use App\Services\AuditLogger;
use App\Services\ImageUploadService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class JobVacancyController extends Controller
{
    public function __construct(private AuditLogger $audit, private ImageUploadService $images) {}

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::enum(JobStatus::class)],
        ]);
        $search = trim((string) ($filters['search'] ?? ''));
        $like = '%'.addcslashes($search, '%_\\').'%';

        $jobs = JobVacancy::query()
            ->when($search !== '', fn (Builder $q) => $q->where(fn (Builder $q) => $q->where('title', 'like', $like)->orWhere('company_name', 'like', $like)))
            ->when($filters['status'] ?? null, fn (Builder $q, string $status) => $q->where('status', $status))
            ->latest('updated_at')
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (JobVacancy $job) => [
                'id' => $job->id,
                'title' => $job->title,
                'slug' => $job->slug,
                'company_name' => $job->company_name,
                'location' => $job->location,
                'status' => $job->status->value,
                'is_open' => $job->isOpen(),
                'deadline' => $job->deadline?->toDateString(),
                'updated_at' => $job->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/jobs/index', [
            'jobs' => $jobs,
            'filters' => ['search' => $search, 'status' => $filters['status'] ?? null],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/jobs/form', [
            'job' => null,
            ...$this->formOptions(),
        ]);
    }

    public function store(JobVacancyRequest $request): RedirectResponse
    {
        $job = new JobVacancy([
            ...$request->jobData(),
            'created_by' => $request->user()?->id,
        ]);

        if ($logo = $request->file('company_logo')) {
            $job->company_logo_path = $this->images->store($logo, ImagePreset::CompanyLogo);
        }

        $job->save();
        $this->audit->log(AuditAction::JobCreated, $job);

        return to_route('admin.jobs.edit', $job)->with('success', __('admin.jobs.created'));
    }

    public function edit(JobVacancy $jobVacancy): Response
    {
        $job = $jobVacancy;

        return Inertia::render('admin/jobs/form', [
            'job' => [
                'id' => $job->id,
                'title' => $job->title,
                'slug' => $job->slug,
                'company_name' => $job->company_name,
                'company_logo_url' => $job->companyLogoUrl(),
                'location' => $job->location,
                'employment_type' => $job->employment_type->value,
                'work_arrangement' => $job->work_arrangement->value,
                'salary_min' => $job->salary_min,
                'salary_max' => $job->salary_max,
                'description' => $job->description,
                'apply_url' => $job->apply_url,
                'apply_email' => $job->apply_email,
                'deadline' => $job->deadline?->toDateString(),
                'status' => $job->status->value,
                'is_open' => $job->isOpen(),
            ],
            ...$this->formOptions(),
        ]);
    }

    public function update(JobVacancyRequest $request, JobVacancy $jobVacancy): RedirectResponse
    {
        $job = $jobVacancy;
        $oldLogo = $job->company_logo_path;
        $previousStatus = $job->status;

        $job->fill($request->jobData($job));

        if ($logo = $request->file('company_logo')) {
            $job->company_logo_path = $this->images->store($logo, ImagePreset::CompanyLogo);
        } elseif ($request->boolean('remove_company_logo')) {
            $job->company_logo_path = null;
        }

        $job->save();

        $fields = $this->audit->changedFields($job);
        $published = JobStatus::Published;

        // Moving into or out of "published" gets its own action; draft <-> closed
        // stays a plain status change.
        if (($job->status === $published) !== ($previousStatus === $published)) {
            $fields = array_values(array_diff($fields, ['status']));
            $this->audit->log($job->status === $published ? AuditAction::JobPublished : AuditAction::JobUnpublished, $job);
        }

        if ($fields !== []) {
            $this->audit->log(AuditAction::JobUpdated, $job, ['fields' => $fields]);
        }

        if ($oldLogo !== $job->company_logo_path) {
            $this->images->delete($oldLogo);
        }

        return back()->with('success', __('admin.jobs.updated'));
    }

    public function destroy(JobVacancy $jobVacancy): RedirectResponse
    {
        $jobVacancy->delete();
        $this->audit->log(AuditAction::JobDeleted, $jobVacancy);

        return to_route('admin.jobs.index')->with('success', __('admin.jobs.deleted'));
    }

    /**
     * @return array<string, list<string>>
     */
    private function formOptions(): array
    {
        return [
            'employmentTypes' => array_map(fn (EmploymentType $type) => $type->value, JobVacancy::EMPLOYMENT_TYPES),
            'workArrangements' => array_map(fn (WorkArrangement $type) => $type->value, WorkArrangement::cases()),
            'statuses' => array_map(fn (JobStatus $status) => $status->value, JobStatus::cases()),
        ];
    }
}
