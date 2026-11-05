<?php

use App\Models\User;

it('blocks non admins from admin panel', function () {
    $this->actingAs(User::factory()->create())->get('/admin')->assertForbidden();
    $this->actingAs(User::factory()->admin()->create())->get('/admin')->assertOk();
});

it('restricts the admins page to superadmin', function () {
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->get('/admin/admins')->assertForbidden();
    $this->actingAs(User::factory()->superAdmin()->create())->get('/admin/admins')->assertOk();
});

it('shares auth user shape', function () {
    $this->actingAs(User::factory()->admin()->create())->get('/admin')
        ->assertInertia(fn ($p) => $p->where('auth.user.is_admin', true)->where('auth.user.roles', ['admin'])
            ->where('auth.user.has_pending_recommendations', false));
});

it('renders every admin page for a superadmin', function (string $url, string $component) {
    $super = User::factory()->superAdmin()->create();
    $this->actingAs($super);

    $this->get($url)->assertOk()->assertInertia(fn ($p) => $p->component($component));
})->with([
    ['/admin', 'admin/dashboard'],
    ['/admin/admins?search=a', 'admin/admins/index'],
    ['/admin/settings', 'admin/settings/edit'],
    ['/admin/majors?search=Teknik', 'admin/majors/index'],
    ['/admin/study-programs?status=active', 'admin/study-programs/index'],
]);
