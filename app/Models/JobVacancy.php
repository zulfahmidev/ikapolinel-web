<?php

namespace App\Models;

use App\Enums\EmploymentType;
use App\Enums\JobStatus;
use App\Enums\WorkArrangement;
use App\Models\Concerns\HasSlug;
use App\Services\ImageUploadService;
use Carbon\CarbonImmutable;
use Database\Factories\JobVacancyFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Job vacancy posted by an admin (docs/DESIGN.md 4.4). A vacancy is open
 * through the whole deadline day; `jobs:close-expired` closes it afterwards.
 *
 * @property int $id
 * @property string $title
 * @property string $slug
 * @property string $company_name
 * @property string|null $company_logo_path
 * @property string $location
 * @property EmploymentType $employment_type
 * @property WorkArrangement $work_arrangement
 * @property int|null $salary_min
 * @property int|null $salary_max
 * @property string $description
 * @property string|null $apply_url
 * @property string|null $apply_email
 * @property CarbonImmutable|null $deadline
 * @property JobStatus $status
 * @property int $created_by
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 * @property CarbonImmutable|null $deleted_at
 */
#[Fillable(['title', 'slug', 'company_name', 'company_logo_path', 'location', 'employment_type', 'work_arrangement', 'salary_min', 'salary_max', 'description', 'apply_url', 'apply_email', 'deadline', 'status', 'created_by'])]
class JobVacancy extends Model
{
    /** @use HasFactory<JobVacancyFactory> */
    use HasFactory, HasSlug, SoftDeletes;

    /** Employment types a vacancy can have (no `self_employed`). */
    public const EMPLOYMENT_TYPES = [
        EmploymentType::FullTime,
        EmploymentType::PartTime,
        EmploymentType::Contract,
        EmploymentType::Internship,
        EmploymentType::Freelance,
    ];

    protected $attributes = [
        'status' => 'draft',
    ];

    protected function casts(): array
    {
        return [
            'employment_type' => EmploymentType::class,
            'work_arrangement' => WorkArrangement::class,
            'status' => JobStatus::class,
            'deadline' => 'date',
            'salary_min' => 'integer',
            'salary_max' => 'integer',
        ];
    }

    /**
     * Published and the deadline (if any) has not passed; open all day long
     * on the deadline itself.
     *
     * @param  Builder<JobVacancy>  $query
     */
    public function scopeOpen(Builder $query): void
    {
        $query->where('status', JobStatus::Published)
            ->where(fn (Builder $q) => $q->whereNull('deadline')->orWhere('deadline', '>=', today()->toDateString()));
    }

    public function isOpen(): bool
    {
        return $this->status === JobStatus::Published
            && ($this->deadline === null || $this->deadline->gte(today()));
    }

    public function companyLogoUrl(): ?string
    {
        return app(ImageUploadService::class)->url($this->company_logo_path);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Public card shape used by <JobCard>.
     *
     * @return array<string, mixed>
     */
    public function toCardArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'company_name' => $this->company_name,
            'company_logo_url' => $this->companyLogoUrl(),
            'location' => $this->location,
            'employment_type' => $this->employment_type->value,
            'work_arrangement' => $this->work_arrangement->value,
            'salary_min' => $this->salary_min,
            'salary_max' => $this->salary_max,
            'deadline' => $this->deadline?->toDateString(),
            'is_open' => $this->isOpen(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
