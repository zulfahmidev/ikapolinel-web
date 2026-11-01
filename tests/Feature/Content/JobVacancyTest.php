<?php

use App\Enums\JobStatus;
use App\Models\AuditLog;
use App\Models\JobVacancy;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;

// Review Focus #3
it('keeps a job with deadline today open', function () {
    JobVacancy::factory()->published()->create(['deadline' => today()]);
    JobVacancy::factory()->published()->create(['deadline' => today()->subDay()]);
    $this->get(route('jobs.index'))->assertInertia(fn ($p) => $p->component('public/jobs/index')->has('jobs.data', 1));
});

it('closes expired jobs via command', function () {
    $job = JobVacancy::factory()->published()->create(['deadline' => today()->subDay()]);
    $this->artisan('jobs:close-expired')->assertSuccessful();
    expect($job->fresh()->status)->toBe(JobStatus::Closed);
});

it('requires apply url or apply email and rejects self_employed', fn () => $this->actingAs(User::factory()->admin()->create())
    ->post(route('admin.jobs.store'), ['title' => 'Dev', 'company_name' => 'PT X', 'location' => 'Lhokseumawe', 'employment_type' => 'self_employed', 'work_arrangement' => 'onsite', 'description' => 'x', 'status' => 'draft'])
    ->assertSessionHasErrors(['employment_type', 'apply_url']));

it('leaves open, draft and future-deadline jobs alone when closing', function () {
    $open = JobVacancy::factory()->published()->create(['deadline' => today()]);
    $noDeadline = JobVacancy::factory()->published()->create(['deadline' => null]);
    $draft = JobVacancy::factory()->create(['deadline' => today()->subDay()]);
    $this->artisan('jobs:close-expired')->assertSuccessful();
    expect($open->fresh()->status)->toBe(JobStatus::Published)
        ->and($noDeadline->fresh()->status)->toBe(JobStatus::Published)
        ->and($draft->fresh()->status)->toBe(JobStatus::Draft);
});

it('schedules the daily job closing and pruning', function () {
    Artisan::call('schedule:list');
    expect(Artisan::output())->toContain('jobs:close-expired', 'model:prune');
});

it('filters jobs by type, arrangement, location and search', function () {
    JobVacancy::factory()->published()->create(['title' => 'Backend Developer', 'company_name' => 'PT Teknologi Nusantara', 'employment_type' => 'full_time', 'work_arrangement' => 'remote', 'location' => 'Jakarta']);
    JobVacancy::factory()->published()->create(['title' => 'Staf Admin', 'company_name' => 'PT Maju', 'employment_type' => 'contract', 'work_arrangement' => 'onsite', 'location' => 'Lhokseumawe']);
    JobVacancy::factory()->create(['status' => 'closed']);
    $this->get(route('jobs.index', ['employment_type' => 'contract']))->assertInertia(fn ($p) => $p->has('jobs.data', 1)->where('jobs.data.0.title', 'Staf Admin'));
    $this->get(route('jobs.index', ['work_arrangement' => 'remote']))->assertInertia(fn ($p) => $p->has('jobs.data', 1)->where('jobs.data.0.title', 'Backend Developer'));
    $this->get(route('jobs.index', ['location' => 'Lhokseumawe']))->assertInertia(fn ($p) => $p->has('jobs.data', 1));
    $this->get(route('jobs.index', ['search' => 'maju']))->assertInertia(fn ($p) => $p->has('jobs.data', 1)->where('jobs.data.0.title', 'Staf Admin'));
    $this->get(route('jobs.index'))->assertInertia(fn ($p) => $p->has('jobs.data', 2)->where('locations', ['Jakarta', 'Lhokseumawe']));
});

it('shows open and closed jobs but 404s for drafts', function () {
    $open = JobVacancy::factory()->published()->create(['deadline' => today()->addWeek()]);
    $expired = JobVacancy::factory()->published()->create(['deadline' => today()->subDay()]);
    $this->get(route('jobs.show', $open))->assertOk()->assertInertia(fn ($p) => $p->component('public/jobs/show')->where('job.is_open', true)->missing('job.created_by'));
    $this->get(route('jobs.show', $expired))->assertOk()->assertInertia(fn ($p) => $p->where('job.is_open', false));
    $this->get(route('jobs.show', JobVacancy::factory()->create()))->assertNotFound();
});

it('creates a job with logo, sanitized description and audit', function () {
    Storage::fake('public');
    $this->actingAs(User::factory()->admin()->create())->post(route('admin.jobs.store'), [
        'title' => 'Dev', 'company_name' => 'PT X', 'location' => 'Lhokseumawe', 'employment_type' => 'full_time', 'work_arrangement' => 'hybrid',
        'description' => '<p>Kualifikasi</p><img src=x onerror=alert(1)>', 'apply_email' => 'hr@x.co.id', 'salary_min' => 5000000, 'salary_max' => 8000000,
        'deadline' => today()->addMonth()->toDateString(), 'status' => 'published', 'company_logo' => UploadedFile::fake()->image('l.png', 400, 400),
    ])->assertRedirect();
    $job = JobVacancy::first();
    expect($job->description)->not->toContain('onerror')->and($job->salary_max)->toBe(8000000)
        ->and(AuditLog::where('action', 'job.created')->exists())->toBeTrue();
    Storage::disk('public')->assertExists($job->company_logo_path);
});

it('rejects a salary maximum below the minimum', fn () => $this->actingAs(User::factory()->admin()->create())
    ->post(route('admin.jobs.store'), ['salary_min' => 9000000, 'salary_max' => 5000000])
    ->assertSessionHasErrors('salary_max'));

it('audits closing and publishing a job', function () {
    $job = JobVacancy::factory()->published()->create();
    $admin = User::factory()->admin()->create();
    $payload = fn (string $status) => [...$job->only('title', 'company_name', 'location', 'description', 'apply_url'),
        'employment_type' => $job->employment_type->value, 'work_arrangement' => $job->work_arrangement->value, 'deadline' => $job->deadline->toDateString(), 'status' => $status];
    $this->actingAs($admin)->put(route('admin.jobs.update', $job), $payload('closed'))->assertRedirect();
    $this->actingAs($admin)->put(route('admin.jobs.update', $job), $payload('published'))->assertRedirect();
    expect(AuditLog::orderBy('id')->pluck('action')->all())->toBe(['job.unpublished', 'job.published']);
});

it('renders the admin job pages and deletes with audit', function () {
    $job = JobVacancy::factory()->create();
    $this->actingAs(User::factory()->admin()->create());
    $this->get(route('admin.jobs.index', ['search' => 'a', 'status' => 'closed']))->assertOk()->assertInertia(fn ($p) => $p->component('admin/jobs/index'));
    $this->get(route('admin.jobs.create'))->assertOk()->assertInertia(fn ($p) => $p->component('admin/jobs/form'));
    $this->get(route('admin.jobs.edit', $job))->assertOk()->assertInertia(fn ($p) => $p->component('admin/jobs/form')->where('job.id', $job->id));
    $this->delete(route('admin.jobs.destroy', $job))->assertRedirect();
    expect(JobVacancy::count())->toBe(0)->and(AuditLog::where('action', 'job.deleted')->exists())->toBeTrue();
});

it('shows open events and jobs counts on the dashboard', function () {
    JobVacancy::factory()->published()->create();
    JobVacancy::factory()->create();
    $this->actingAs(User::factory()->admin()->create())->get(route('admin.dashboard'))
        ->assertInertia(fn ($p) => $p->where('stats.jobs_open', 1)->where('stats.events_upcoming', 0));
});
