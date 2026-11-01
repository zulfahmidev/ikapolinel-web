<?php

use App\Models\AlumniProfile;
use App\Models\User;
use Illuminate\Support\Facades\Route;

it('lets verified alumni see other alumni but hides nim and private contacts', function () {
    $owner = User::factory()->verifiedAlumni()->create();
    $owner->profileOrCreate()->update(['phone' => '0812', 'show_phone' => false, 'birth_date' => '1995-01-01', 'gender' => 'female']);
    $owner->alumniProfile->update(['nim' => '1234']);
    $this->actingAs(User::factory()->verifiedAlumni()->create())->get(route('alumni.show', $owner))
        ->assertInertia(fn ($p) => $p->component('alumni/show')->missing('profile.nim')->missing('profile.phone')->missing('profile.birth_date')
            ->missing('profile.email')->missing('profile.gender')->missing('profile.visibility')->where('profile.name', $owner->name));
});

it('shows email and phone to alumni only when allowed', function () {
    $owner = User::factory()->verifiedAlumni()->create();
    $owner->profileOrCreate()->update(['phone' => '0812', 'show_phone' => true, 'show_email' => true]);
    $this->actingAs(User::factory()->verifiedAlumni()->create())->get(route('alumni.show', $owner))
        ->assertInertia(fn ($p) => $p->where('profile.phone', '0812')->where('profile.email', $owner->email));
});

it('returns 404 for unverified profiles and non alumni viewers', function () {
    $this->actingAs(User::factory()->verifiedAlumni()->create())->get(route('alumni.show', User::factory()->create()))->assertNotFound();
    $this->actingAs(User::factory()->create())->get(route('alumni.show', User::factory()->verifiedAlumni()->create()))->assertNotFound();
});

it('redirects guests to login', fn () => $this->get(route('alumni.show', User::factory()->verifiedAlumni()->create()))->assertRedirect(route('login')));

it('lets admins see everything', function () {
    $owner = User::factory()->create();
    $owner->profileOrCreate()->update(['phone' => '0812', 'show_phone' => false, 'birth_date' => '1995-01-01']);
    AlumniProfile::factory()->for($owner)->create(['nim' => '1234']);
    $this->actingAs(User::factory()->admin()->create())->get(route('alumni.show', $owner))
        ->assertInertia(fn ($p) => $p->where('profile.nim', '1234')->where('profile.phone', '0812')->where('profile.birth_date', '1995-01-01'));
});

it('lets owners open their own public profile even before verification', function () {
    $u = User::factory()->create();
    $this->actingAs($u)->get(route('alumni.show', $u))->assertOk();
});

it('previews own profile as another alumnus', function () {
    $u = User::factory()->verifiedAlumni()->create();
    $u->alumniProfile->update(['nim' => '1234']);
    $u->profileOrCreate()->update(['phone' => '0812', 'show_phone' => false]);
    $this->actingAs($u)->get(route('profile.show', ['view_as' => 'alumni']))->assertInertia(fn ($p) => $p->missing('profile.nim')->missing('profile.phone')->where('viewAs', 'alumni'));
    $this->actingAs($u)->get(route('profile.show'))->assertInertia(fn ($p) => $p->where('profile.nim', '1234')->where('profile.phone', '0812'));
});

it('updates privacy settings', function () {
    $u = User::factory()->create();
    $this->actingAs($u)->get(route('settings.privacy.edit'))->assertOk()->assertInertia(fn ($p) => $p->component('account/settings/privacy')
        ->where('privacy.show_email', false)->where('privacy.show_in_directory', true));
    $this->actingAs($u)->put(route('settings.privacy.update'), ['show_email' => true, 'show_phone' => true, 'show_in_directory' => false])->assertRedirect();
    expect($u->fresh()->profile)->show_email->toBeTrue()->show_phone->toBeTrue()->show_in_directory->toBeFalse();
});

it('guards the verified.alumni middleware with 403', function () {
    Route::middleware(['web', 'auth', 'verified.alumni'])->get('/_test/alumni-only', fn () => 'ok');
    $this->actingAs(User::factory()->create())->get('/_test/alumni-only')->assertForbidden();
    $this->actingAs(User::factory()->verifiedAlumni()->create())->get('/_test/alumni-only')->assertOk();
});
