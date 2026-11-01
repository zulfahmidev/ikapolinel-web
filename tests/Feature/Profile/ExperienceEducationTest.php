<?php

use App\Models\Education;
use App\Models\User;
use App\Models\WorkExperience;

it('requires end date unless current and orders current first', function () {
    $u = User::factory()->create();
    $base = ['title' => 'Engineer', 'company' => 'PT X', 'employment_type' => 'full_time', 'start_date' => '2019-03'];
    $this->actingAs($u)->post(route('profile.experiences.store'), [...$base, 'is_current' => false])->assertSessionHasErrors('end_date');
    $this->actingAs($u)->post(route('profile.experiences.store'), [...$base, 'end_date' => '2018-01', 'is_current' => false])->assertSessionHasErrors('end_date');
    $this->actingAs($u)->post(route('profile.experiences.store'), [...$base, 'title' => 'Lama', 'start_date' => '2015-01', 'end_date' => '2018-12', 'is_current' => false])->assertSessionHasNoErrors();
    $this->actingAs($u)->post(route('profile.experiences.store'), [...$base, 'title' => 'Baru', 'start_date' => '2019-01', 'end_date' => '2021-06', 'is_current' => false])->assertSessionHasNoErrors();
    $this->actingAs($u)->post(route('profile.experiences.store'), [...$base, 'title' => 'Sekarang', 'start_date' => '2016-01', 'end_date' => '2020-01', 'is_current' => true])->assertSessionHasNoErrors();
    $list = $u->fresh()->workExperiences;
    expect($list->pluck('title')->all())->toBe(['Sekarang', 'Baru', 'Lama'])
        ->and($list->first()->end_date)->toBeNull()
        ->and($list->first()->start_date->format('Y-m-d'))->toBe('2016-01-01');
});

it('forbids editing someone else experience', fn () => $this->actingAs(User::factory()->create())
    ->put(route('profile.experiences.update', WorkExperience::factory()->create()), ['title' => 'x'])->assertForbidden());

it('updates and deletes own experience', function () {
    $exp = WorkExperience::factory()->create();
    $this->actingAs($exp->user)->put(route('profile.experiences.update', $exp), ['title' => 'Manajer', 'company' => 'PT Y', 'start_date' => '2020-01', 'is_current' => true])->assertSessionHasNoErrors();
    expect($exp->fresh()->title)->toBe('Manajer');
    $this->actingAs($exp->user)->delete(route('profile.experiences.destroy', $exp))->assertRedirect();
    expect(WorkExperience::count())->toBe(0);
});

it('accepts self_employed for work experience', function () {
    $this->actingAs(User::factory()->create())->post(route('profile.experiences.store'), ['title' => 'Pemilik', 'company' => 'Toko Sendiri', 'employment_type' => 'self_employed', 'start_date' => '2020-01', 'is_current' => true])
        ->assertSessionHasNoErrors();
});

it('crud other education with year validation and ownership', function () {
    $u = User::factory()->create();
    $this->actingAs($u)->post(route('profile.educations.store'), ['institution' => 'Universitas Syiah Kuala', 'degree' => 'S2', 'start_year' => 2020, 'end_year' => 2019])->assertSessionHasErrors('end_year');
    $this->actingAs($u)->post(route('profile.educations.store'), ['institution' => 'Universitas Syiah Kuala', 'degree' => 'S2', 'field_of_study' => 'Teknik Sipil', 'start_year' => 2020, 'end_year' => 2022])->assertSessionHasNoErrors();
    $edu = $u->fresh()->educations->first();
    $this->actingAs(User::factory()->create())->delete(route('profile.educations.destroy', $edu))->assertForbidden();
    $this->actingAs($u)->put(route('profile.educations.update', $edu), ['institution' => 'USK', 'start_year' => 2020])->assertSessionHasNoErrors();
    expect($edu->fresh()->institution)->toBe('USK');
    $this->actingAs($u)->delete(route('profile.educations.destroy', $edu))->assertRedirect();
    expect(Education::count())->toBe(0);
});
