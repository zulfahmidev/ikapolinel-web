<?php

use App\Models\AlumniProfile;
use App\Models\StudyProgram;
use App\Models\User;
use App\Models\WorkExperience;

it('shows gate pages to guests and unverified users', function () {
    $this->get(route('alumni.index'))->assertOk()->assertInertia(fn ($p) => $p->component('alumni/gate')->where('reason', 'guest')->missing('alumni'));
    $this->actingAs(User::factory()->create())->get(route('alumni.index'))->assertInertia(fn ($p) => $p->component('alumni/gate')->where('reason', 'unverified'));
    $this->actingAs(User::factory()->has(AlumniProfile::factory()->pending(), 'alumniProfile')->create())->get(route('alumni.index'))
        ->assertInertia(fn ($p) => $p->component('alumni/gate')->where('reason', 'unverified'));
});

it('lists only verified alumni who opt in', function () {
    User::factory()->verifiedAlumni()->count(2)->create();
    User::factory()->verifiedAlumni()->create()->profileOrCreate()->update(['show_in_directory' => false]);
    User::factory()->has(AlumniProfile::factory()->pending(), 'alumniProfile')->create();
    User::factory()->has(AlumniProfile::factory()->state(['status' => 'revoked']), 'alumniProfile')->create();
    $this->actingAs(User::factory()->verifiedAlumni()->create())->get(route('alumni.index'))
        ->assertInertia(fn ($p) => $p->component('alumni/index')->has('alumni.data', 3)); // 2 + viewer
});

it('filters by study program, year, city and searches skills and company', function () {
    $viewer = User::factory()->verifiedAlumni()->create(['name' => 'Zz Viewer']);
    $viewer->alumniProfile->update(['entry_year' => 2001, 'graduation_year' => 2004]); // never matches the filters below
    $sp = StudyProgram::factory()->create();
    $a = User::factory()->verifiedAlumni()->create(['name' => 'Andi Sipil']);
    $a->alumniProfile->update(['major_id' => $sp->major_id, 'study_program_id' => $sp->id, 'entry_year' => 2012, 'graduation_year' => 2015]);
    $a->profileOrCreate()->update(['city' => 'Medan', 'skills' => ['AutoCAD', 'SAP2000']]);
    $b = User::factory()->verifiedAlumni()->create(['name' => 'Budi Mesin']);
    $b->alumniProfile->update(['entry_year' => 2018, 'graduation_year' => 2021]);
    $b->profileOrCreate()->update(['city' => 'Lhokseumawe']);
    WorkExperience::factory()->for($b)->create(['company' => 'PT Arun Zulvikar']);
    $get = fn (array $q) => $this->actingAs($viewer)->get(route('alumni.index', $q));

    $get(['study_program_id' => $sp->id])->assertInertia(fn ($p) => $p->has('alumni.data', 1)->where('alumni.data.0.name', 'Andi Sipil'));
    $get(['major_id' => $sp->major_id])->assertInertia(fn ($p) => $p->has('alumni.data', 1));
    $get(['entry_year' => 2018])->assertInertia(fn ($p) => $p->has('alumni.data', 1)->where('alumni.data.0.name', 'Budi Mesin'));
    $get(['graduation_year' => 2015])->assertInertia(fn ($p) => $p->has('alumni.data', 1));
    $get(['city' => 'medan'])->assertInertia(fn ($p) => $p->has('alumni.data', 1));
    $get(['q' => 'sap2000'])->assertInertia(fn ($p) => $p->has('alumni.data', 1)->where('alumni.data.0.name', 'Andi Sipil'));
    $get(['q' => 'zulvikar'])->assertInertia(fn ($p) => $p->has('alumni.data', 1)->where('alumni.data.0.name', 'Budi Mesin'));
    $get(['q' => 'Andi'])->assertInertia(fn ($p) => $p->has('alumni.data', 1));
    $get(['q' => '%'])->assertInertia(fn ($p) => $p->has('alumni.data', 0));
});

it('never exposes nim or private contacts in directory cards', function () {
    $other = User::factory()->verifiedAlumni()->create();
    $other->alumniProfile->update(['nim' => '1234']);
    $other->profileOrCreate()->update(['phone' => '0812', 'show_phone' => false, 'birth_date' => '1990-01-01']);
    $card = $this->actingAs(User::factory()->verifiedAlumni()->create())->get(route('alumni.index'))->inertiaProps('alumni.data');
    expect(collect($card)->flatMap(fn ($c) => array_keys($c))->unique()->values()->all())
        ->toEqualCanonicalizing(['username', 'name', 'photo_url', 'cover_url', 'headline', 'city', 'study_program', 'level', 'entry_year']);
});

it('offers filter options and paginates by 12', function () {
    User::factory()->verifiedAlumni()->count(13)->create();
    $this->actingAs(User::factory()->verifiedAlumni()->create())->get(route('alumni.index'))
        ->assertInertia(fn ($p) => $p->has('alumni.data', 12)->where('alumni.total', 14)->has('options.majors')->has('options.years'));
});
