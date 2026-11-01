<?php

use App\Enums\AlumniStatus;
use App\Models\AuditLog;
use App\Models\Event;
use App\Models\JobVacancy;
use App\Models\StudyProgram;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

it('generates unique usernames', function () {
    expect(User::factory()->create(['name' => 'Budi Santoso'])->username)->toBe('budi-santoso')
        ->and(User::factory()->create(['name' => 'Budi Santoso'])->username)->toBe('budi-santoso-2');
});

it('falls back to a usable username for names without letters', function () {
    expect(User::factory()->create(['name' => '!!!'])->username)->toMatch('/^[a-z0-9-]{3,30}$/');
});

it('saves pnl education without nim and validates years', function () {
    $u = User::factory()->create();
    $sp = StudyProgram::factory()->create();
    $this->actingAs($u)->put(route('profile.sections.update', 'pnl-education'), ['major_id' => $sp->major_id, 'study_program_id' => $sp->id, 'entry_year' => 2015, 'graduation_year' => 2014])->assertSessionHasErrors('graduation_year');
    $this->actingAs($u)->put(route('profile.sections.update', 'pnl-education'), ['major_id' => $sp->major_id, 'study_program_id' => $sp->id, 'entry_year' => 2015, 'graduation_year' => 2019])->assertRedirect();
    expect($u->fresh()->alumniProfile)->nim->toBeNull()->status->toBe(AlumniStatus::Unverified);
});

it('rejects a graduation year in the future', function () {
    $sp = StudyProgram::factory()->create();
    $this->actingAs(User::factory()->create())->put(route('profile.sections.update', 'pnl-education'), ['major_id' => $sp->major_id, 'study_program_id' => $sp->id, 'entry_year' => 2015, 'graduation_year' => now()->year + 1])
        ->assertSessionHasErrors('graduation_year');
});

it('rejects a study program from another major', function () {
    $sp = StudyProgram::factory()->create();
    $other = StudyProgram::factory()->create();
    $this->actingAs(User::factory()->create())->put(route('profile.sections.update', 'pnl-education'), ['major_id' => $other->major_id, 'study_program_id' => $sp->id, 'entry_year' => 2015, 'graduation_year' => 2019])
        ->assertSessionHasErrors('study_program_id');
});

it('keeps nim optional and not unique', function () {
    $sp = StudyProgram::factory()->create();
    $payload = ['major_id' => $sp->major_id, 'study_program_id' => $sp->id, 'entry_year' => 2015, 'graduation_year' => 2019, 'nim' => '1234'];
    $this->actingAs($a = User::factory()->create())->put(route('profile.sections.update', 'pnl-education'), $payload)->assertSessionHasNoErrors();
    $this->actingAs($b = User::factory()->create())->put(route('profile.sections.update', 'pnl-education'), $payload)->assertSessionHasNoErrors();
    expect($a->fresh()->alumniProfile->nim)->toBe('1234')->and($b->fresh()->alumniProfile->nim)->toBe('1234');
});

it('limits skills to 20 and about to 2000 chars', function () {
    $u = User::factory()->create();
    $this->actingAs($u)->put(route('profile.sections.update', 'skills'), ['skills' => array_map(fn ($i) => "Skill {$i}", range(1, 21))])->assertSessionHasErrors('skills');
    $this->actingAs($u)->put(route('profile.sections.update', 'about'), ['about' => str_repeat('a', 2001)])->assertSessionHasErrors('about');
    $this->actingAs($u)->put(route('profile.sections.update', 'skills'), ['skills' => ['Laravel', ' React ', 'laravel', '']])->assertSessionHasNoErrors();
    expect($u->fresh()->profile->skills)->toBe(['Laravel', 'React']);
});

it('updates the header with photo and cover at fixed sizes', function () {
    Storage::fake('public');
    $u = User::factory()->create();
    $this->actingAs($u)->put(route('profile.sections.update', 'header'), [
        'name' => 'Rina Amelia', 'headline' => 'Software Engineer di PT X', 'city' => 'Lhokseumawe', 'province' => 'Aceh',
        'photo' => UploadedFile::fake()->image('p.png', 900, 900), 'cover' => UploadedFile::fake()->image('c.png', 2000, 500),
    ])->assertRedirect()->assertSessionHasNoErrors();
    $profile = $u->fresh()->profile;
    expect($u->fresh()->name)->toBe('Rina Amelia')->and($profile->headline)->toBe('Software Engineer di PT X');
    expect(array_slice(getimagesizefromstring(Storage::disk('public')->get($profile->photo_path)), 0, 2))->toBe([400, 400])
        ->and(array_slice(getimagesizefromstring(Storage::disk('public')->get($profile->cover_path)), 0, 2))->toBe([1584, 396]);
});

it('rejects a headline over 150 chars and an oversized photo', function () {
    $this->actingAs(User::factory()->create())->put(route('profile.sections.update', 'header'), [
        'name' => 'Rina', 'headline' => str_repeat('a', 151), 'photo' => UploadedFile::fake()->image('p.png')->size(3000),
    ])->assertSessionHasErrors(['headline', 'photo']);
});

it('saves contact links and validates urls', function () {
    $u = User::factory()->create();
    $this->actingAs($u)->put(route('profile.sections.update', 'contact'), ['phone' => '0812 3456 789', 'linkedin_url' => 'bukan url'])->assertSessionHasErrors('linkedin_url');
    $this->actingAs($u)->put(route('profile.sections.update', 'contact'), [
        'phone' => '0812 3456 789', 'linkedin_url' => 'https://linkedin.com/in/rina', 'social_links' => ['instagram' => 'https://instagram.com/rina', 'x' => ''],
    ])->assertSessionHasNoErrors();
    expect($u->fresh()->profile)->phone->toBe('0812 3456 789')->social_links->toBe(['instagram' => 'https://instagram.com/rina']);
});

it('404s for an unknown section and never writes audit logs for profile edits', function () {
    $u = User::factory()->create();
    $this->actingAs($u)->put(route('profile.sections.update', 'nope'), [])->assertNotFound();
    $this->actingAs($u)->put(route('profile.sections.update', 'about'), ['about' => 'Halo'])->assertRedirect();
    expect(AuditLog::count())->toBe(0);
});

it('shares username, avatar and alumni status with every page', function () {
    $u = User::factory()->verifiedAlumni()->create();
    $u->profileOrCreate()->update(['photo_path' => 'profiles/a.webp']);
    $this->actingAs($u)->get(route('profile.show'))->assertInertia(fn ($p) => $p
        ->where('auth.user.username', $u->username)
        ->where('auth.user.avatar_url', '/storage/profiles/a.webp')
        ->where('auth.user.is_verified_alumni', true));
});

it('renders profil saya with completeness, upcoming events and latest jobs', function () {
    Event::factory()->published()->count(4)->create();
    JobVacancy::factory()->published()->count(4)->create();
    $this->actingAs(User::factory()->create())->get(route('profile.show'))->assertOk()->assertInertia(fn ($p) => $p
        ->component('account/profile')->has('profile')->has('completeness.percent')
        ->has('upcomingEvents', 3)->has('latestJobs', 3)->where('viewAs', null));
});

it('updates the username in account settings', function () {
    $u = User::factory()->create();
    User::factory()->create(['username' => 'diambil']);
    $this->actingAs($u)->patch(route('settings.account.update'), ['name' => $u->name, 'email' => $u->email, 'username' => 'diambil'])->assertSessionHasErrors('username');
    $this->actingAs($u)->patch(route('settings.account.update'), ['name' => $u->name, 'email' => $u->email, 'username' => 'Bad Name!'])->assertSessionHasErrors('username');
    $this->actingAs($u)->patch(route('settings.account.update'), ['name' => $u->name, 'email' => $u->email, 'username' => 'rina-amelia'])->assertSessionHasNoErrors();
    expect($u->fresh()->username)->toBe('rina-amelia');
});
