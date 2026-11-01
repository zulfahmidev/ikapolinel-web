<?php

use App\Enums\AlumniStatus;
use App\Enums\RecommendationStatus;
use App\Models\AlumniProfile;
use App\Models\AuditLog;
use App\Models\User;

it('lets admin verify manually and cancels pending requests', function () {
    [$profile, $requests] = pendingApplicationWith(3);
    $this->actingAs(User::factory()->admin()->create())->post(route('admin.users.verify', $profile->user), ['note' => 'Pengurus IKAPNL'])->assertRedirect();
    expect($profile->fresh())->status->toBe(AlumniStatus::Verified)->verified_via->toBe('admin')
        ->and($requests->every(fn ($r) => $r->fresh()->status === RecommendationStatus::Cancelled))->toBeTrue()
        ->and(AuditLog::where('action', 'alumni.admin_verified')->first()->properties)->toBe(['note' => 'Pengurus IKAPNL']);
});

it('verifies an unverified user with complete pnl education but not one without', function () {
    $admin = User::factory()->admin()->create();
    $a = applicant();
    $this->actingAs($admin)->post(route('admin.users.verify', $a))->assertRedirect();
    expect($a->alumniProfile->fresh()->status)->toBe(AlumniStatus::Verified);
    $this->actingAs($admin)->post(route('admin.users.verify', User::factory()->create()))->assertSessionHas('error');
});

it('lets admin reject pending and revoke verified with notes', function () {
    $admin = User::factory()->admin()->create();
    [$profile, $requests] = pendingApplicationWith(3);
    $this->actingAs($admin)->post(route('admin.users.reject', $profile->user), ['note' => 'Data tidak sesuai'])->assertRedirect();
    expect($profile->fresh()->status)->toBe(AlumniStatus::Rejected)
        ->and($requests[0]->fresh()->status)->toBe(RecommendationStatus::Cancelled)
        ->and(AuditLog::where('action', 'alumni.admin_rejected')->first()->properties)->toBe(['note' => 'Data tidak sesuai']);
    $verified = User::factory()->verifiedAlumni()->create();
    $this->actingAs($admin)->post(route('admin.users.revoke', $verified), ['note' => 'Penyalahgunaan'])->assertRedirect();
    expect($verified->alumniProfile->fresh()->status)->toBe(AlumniStatus::Revoked)
        ->and(AuditLog::where('action', 'alumni.revoked')->first()->properties)->toBe(['note' => 'Penyalahgunaan']);
    $this->actingAs($admin)->post(route('admin.users.reject', $verified))->assertSessionHas('error');
});

it('shows history from audit logs on user detail', function () {
    [$profile] = pendingApplicationWith(3);
    $this->actingAs(User::factory()->admin()->create())->get(route('admin.users.show', $profile->user))
        ->assertInertia(fn ($p) => $p->where('history.0.action', 'alumni.application_submitted')->has('requests', 3)->where('requests.0.status', 'pending'));
});

it('flags duplicate nim to admins', function () {
    [$profile] = pendingApplicationWith(3);
    $profile->update(['nim' => '1234']);
    AlumniProfile::factory()->verified()->create(['nim' => '1234']);
    [$other] = pendingApplicationWith(3);
    $this->actingAs(User::factory()->admin()->create())->get(route('admin.alumni-applications.index'))
        ->assertOk()->assertInertia(fn ($p) => $p->component('admin/alumni-applications/index')->has('applications.data', 2)
        ->where('applications.data.0.nim_duplicates', 1)->where('applications.data.1.nim_duplicates', 0)
        ->has('applications.data.0.requests', 3));
});

it('shares the pending application count on admin pages only', function () {
    pendingApplicationWith(3);
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->get(route('admin.dashboard'))->assertInertia(fn ($p) => $p->where('admin.pending_applications_count', 1));
    $this->actingAs($admin)->get(route('profile.show'))->assertInertia(fn ($p) => $p->where('admin', null));
});
