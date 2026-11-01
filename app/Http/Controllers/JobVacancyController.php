<?php

namespace App\Http\Controllers;

use App\Enums\EmploymentType;
use App\Enums\JobStatus;
use App\Enums\WorkArrangement;
use App\Models\JobVacancy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JobVacancyController extends Controller
{
    public function index(Request $request): Response
    {
        // Unknown values (and `self_employed`, which vacancies never use) are ignored.
        $type = EmploymentType::tryFrom((string) $request->query('employment_type'));
        $arrangement = WorkArrangement::tryFrom((string) $request->query('work_arrangement'));

        $filters = [
            'employment_type' => $type !== null && in_array($type, JobVacancy::EMPLOYMENT_TYPES, true) ? $type->value : '',
            'work_arrangement' => $arrangement !== null ? $arrangement->value : '',
            'location' => trim((string) $request->query('location', '')),
            'search' => trim((string) $request->query('search', '')),
        ];
        $like = '%'.addcslashes($filters['search'], '%_\\').'%';

        $jobs = JobVacancy::query()
            ->open()
            ->when($filters['employment_type'] !== '', fn (Builder $q) => $q->where('employment_type', $filters['employment_type']))
            ->when($filters['work_arrangement'] !== '', fn (Builder $q) => $q->where('work_arrangement', $filters['work_arrangement']))
            ->when($filters['location'] !== '', fn (Builder $q) => $q->where('location', $filters['location']))
            ->when($filters['search'] !== '', fn (Builder $q) => $q->where(fn (Builder $q) => $q->where('title', 'like', $like)->orWhere('company_name', 'like', $like)))
            ->latest()
            ->latest('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (JobVacancy $job) => $job->toCardArray());

        return Inertia::render('public/jobs/index', [
            'jobs' => $jobs,
            'filters' => $filters,
            'employmentTypes' => array_map(fn (EmploymentType $type) => $type->value, JobVacancy::EMPLOYMENT_TYPES),
            'workArrangements' => array_map(fn (WorkArrangement $type) => $type->value, WorkArrangement::cases()),
            'locations' => JobVacancy::query()->open()->distinct()->orderBy('location')->pluck('location')->all(),
        ]);
    }

    /**
     * Closed or expired vacancies stay reachable (shared links) and say so;
     * drafts are hidden.
     */
    public function show(JobVacancy $jobVacancy): Response
    {
        abort_if($jobVacancy->status === JobStatus::Draft, 404);

        return Inertia::render('public/jobs/show', [
            'job' => [
                ...$jobVacancy->toCardArray(),
                'description' => $jobVacancy->description,
                'apply_url' => $jobVacancy->apply_url,
                'apply_email' => $jobVacancy->apply_email,
                'share_image_url' => $jobVacancy->companyLogoUrl() ? url($jobVacancy->companyLogoUrl()) : null,
            ],
        ]);
    }
}
