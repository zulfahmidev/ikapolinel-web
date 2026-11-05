<?php

namespace App\Http\Requests\Admin;

use App\Enums\EmploymentType;
use App\Enums\JobStatus;
use App\Enums\WorkArrangement;
use App\Models\JobVacancy;
use App\Support\RichText;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;

class JobVacancyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $description = $this->input('description');

        $this->merge([
            'description' => is_string($description) && ! RichText::isEmpty($cleaned = RichText::sanitize($description)) ? $cleaned : null,
            'slug' => $this->filled('slug') ? $this->input('slug') : null,
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var JobVacancy|null $job */
        $job = $this->route('jobVacancy');

        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:190', 'alpha_dash:ascii', Rule::unique('job_vacancies', 'slug')->ignore($job?->id)],
            'company_name' => ['required', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'employment_type' => ['required', (new Enum(EmploymentType::class))->only(JobVacancy::EMPLOYMENT_TYPES)],
            'work_arrangement' => ['required', Rule::enum(WorkArrangement::class)],
            'salary_min' => ['nullable', 'integer', 'min:0', 'max:4294967295'],
            'salary_max' => ['nullable', 'integer', 'min:0', 'max:4294967295', ...($this->filled('salary_min') ? ['gte:salary_min'] : [])],
            'description' => ['required', 'string'],
            'apply_url' => ['nullable', 'required_without:apply_email', 'url:http,https', 'max:255'],
            'apply_email' => ['nullable', 'required_without:apply_url', 'email', 'max:255'],
            'deadline' => ['nullable', 'date'],
            'status' => ['required', Rule::enum(JobStatus::class)],
            'company_logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_company_logo' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'title' => 'Posisi',
            'slug' => 'Slug',
            'company_name' => 'Nama perusahaan',
            'location' => 'Lokasi',
            'employment_type' => 'Tipe kerja',
            'work_arrangement' => 'Sistem kerja',
            'salary_min' => 'Gaji minimum',
            'salary_max' => 'Gaji maksimum',
            'description' => 'Deskripsi & kualifikasi',
            'apply_url' => 'Tautan lamaran',
            'apply_email' => 'Email lamaran',
            'deadline' => 'Batas waktu',
            'status' => 'Status',
            'company_logo' => 'Logo perusahaan',
        ];
    }

    public function status(): JobStatus
    {
        return JobStatus::from($this->validated('status'));
    }

    /**
     * Column values for the vacancy row (logo handled by the controller).
     *
     * @return array<string, mixed>
     */
    public function jobData(?JobVacancy $job = null): array
    {
        return [
            'title' => $this->validated('title'),
            'slug' => $this->validated('slug') ?? $job?->slug,
            'company_name' => $this->validated('company_name'),
            'location' => $this->validated('location'),
            'employment_type' => $this->validated('employment_type'),
            'work_arrangement' => $this->validated('work_arrangement'),
            'salary_min' => $this->validated('salary_min'),
            'salary_max' => $this->validated('salary_max'),
            'description' => $this->validated('description'),
            'apply_url' => $this->validated('apply_url'),
            'apply_email' => $this->validated('apply_email'),
            'deadline' => $this->validated('deadline'),
            'status' => $this->status(),
        ];
    }
}
