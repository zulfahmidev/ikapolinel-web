<?php

use App\Models\AuditLog;
use App\Models\User;

it('normalizes case and whitespace', function () { // Review Focus #1
    User::factory()->verifiedAlumni()->create(['email' => 'budi@mail.com']);
    $this->actingAs(applicant())->postJson(route('alumni-verification.check-email'), ['email' => '  Budi@Mail.COM '])
        ->assertJson(['valid' => true, 'preview' => ['email' => 'budi@mail.com']])
        ->assertJsonMissingPath('preview.phone')->assertJsonMissingPath('preview.city')->assertJsonMissingPath('preview.headline');
});

it('returns only the allowed preview fields', function () {
    $alumnus = User::factory()->verifiedAlumni()->create();
    $alumnus->profileOrCreate()->update(['phone' => '0812', 'city' => 'Medan', 'headline' => 'X', 'show_in_directory' => false]);
    $preview = $this->actingAs(applicant())->postJson(route('alumni-verification.check-email'), ['email' => $alumnus->email])->assertOk()->json('preview');
    expect(array_keys($preview))->toEqualCanonicalizing(['photo_url', 'name', 'email', 'major', 'study_program', 'entry_year']);
});

it('rejects non alumni, self, and ineligible applicants', function () {
    $a = applicant();
    $this->actingAs($a)->postJson(route('alumni-verification.check-email'), ['email' => User::factory()->create()->email])->assertJson(['valid' => false, 'reason' => 'not_alumni']);
    $this->actingAs($a)->postJson(route('alumni-verification.check-email'), ['email' => 'nobody@nowhere.test'])->assertJson(['valid' => false, 'reason' => 'not_alumni']);
    $this->actingAs($a)->postJson(route('alumni-verification.check-email'), ['email' => strtoupper($a->email)])->assertJson(['valid' => false, 'reason' => 'self']);
    $this->actingAs(User::factory()->create())->postJson(route('alumni-verification.check-email'), ['email' => 'x@y.z'])->assertJson(['valid' => false, 'reason' => 'not_eligible']);
    $this->actingAs(User::factory()->verifiedAlumni()->create())->postJson(route('alumni-verification.check-email'), ['email' => 'x@y.z'])->assertJson(['valid' => false, 'reason' => 'not_eligible']);
});

it('throttles after 20 checks and audits once', function () {
    $a = applicant();
    foreach (range(1, 22) as $i) {
        $r = $this->actingAs($a)->postJson(route('alumni-verification.check-email'), ['email' => "x$i@y.z"]);
    }
    $r->assertStatus(429);
    expect(AuditLog::where('action', 'security.email_check_throttled')->count())->toBe(1)
        ->and(AuditLog::where('action', 'security.email_check_throttled')->first()->subject_id)->toBe($a->id);
});

it('does not audit ordinary checks', function () {
    $this->actingAs(applicant())->postJson(route('alumni-verification.check-email'), ['email' => 'x@y.z']);
    expect(AuditLog::count())->toBe(0);
});
