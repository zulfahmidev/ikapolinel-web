<?php

use App\Models\Major;
use App\Models\StudyProgram;
use App\Models\User;
use Database\Seeders\MajorSeeder;

it('seeds the six majors', function () {
    $this->seed(MajorSeeder::class);
    expect(Major::pluck('name')->all())->toEqualCanonicalizing(['Teknik Sipil', 'Teknik Mesin', 'Teknik Elektro', 'Teknik Kimia', 'Tata Niaga', 'Teknologi Informasi dan Komputer']);
});

it('crud study programs and lists only active ones by major', function () {
    $major = Major::factory()->create();
    $this->actingAs(User::factory()->admin()->create())
        ->post(route('admin.study-programs.store'), ['major_id' => $major->id, 'name' => 'Teknik Informatika', 'level' => 'd4', 'is_active' => true])->assertRedirect();
    StudyProgram::factory()->for($major)->create(['is_active' => false]);
    $this->getJson(route('api.study-programs.index', ['major_id' => $major->id]))->assertJsonCount(1);
});
