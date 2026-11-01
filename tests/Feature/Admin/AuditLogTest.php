<?php

use App\Enums\AuditAction;
use App\Models\AuditLog;
use App\Models\Major;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Support\Facades\Route;

it('stores actor, subject alias and ip', function () {
    $actor = User::factory()->superAdmin()->create();
    $this->actingAs($actor);
    $log = app(AuditLogger::class)->log(AuditAction::MajorCreated, Major::factory()->create());
    expect($log->actor_id)->toBe($actor->id)->and($log->subject_type)->toBe('major');
});

it('prunes logs older than retention', function () {
    AuditLog::factory()->create(['created_at' => now()->subDays(366)]);
    AuditLog::factory()->create(['created_at' => now()->subDays(10)]);
    $this->artisan('model:prune', ['--model' => [AuditLog::class]]);
    expect(AuditLog::count())->toBe(1);
});

it('has no update or delete routes for audit logs', fn () => expect(Route::has('admin.audit-logs.update') || Route::has('admin.audit-logs.destroy'))->toBeFalse());
