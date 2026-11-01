<?php

use App\Models\User;
use App\Models\WorkExperience;
use App\Support\ProfileCompleteness;

it('computes completeness over seven items', function () {
    $u = User::factory()->create();
    $u->profileOrCreate()->update(['headline' => 'Dev', 'city' => 'Lhokseumawe']);
    expect(ProfileCompleteness::for($u))->toMatchArray(['percent' => 29])->and(ProfileCompleteness::for($u)['missing'])->toContain('photo', 'skills');
});

it('reaches 100 percent when every item is filled', function () {
    $u = User::factory()->verifiedAlumni()->create();
    $u->profileOrCreate()->update(['photo_path' => 'p.webp', 'headline' => 'Dev', 'city' => 'Lhokseumawe', 'about' => 'Halo', 'skills' => ['PHP']]);
    WorkExperience::factory()->for($u)->create();
    expect(ProfileCompleteness::for($u->fresh()))->toBe(['percent' => 100, 'missing' => []]);
});
