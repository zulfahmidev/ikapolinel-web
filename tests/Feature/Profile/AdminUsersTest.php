<?php

use App\Enums\AuditAction;
use App\Models\AlumniProfile;
use App\Models\User;
use App\Services\AuditLogger;

it('lists users and shows profile detail for admins', function () {
    $u = User::factory()->create(['name' => 'Rina Qwertyna']);
    AlumniProfile::factory()->for($u)->pending()->create(['nim' => '1234']);
    User::factory()->verifiedAlumni()->create(['name' => 'Budi']);
    User::factory()->create(['name' => 'Tanpa Profil']);
    $admin = User::factory()->admin()->create();
    $this->actingAs(User::factory()->create())->get(route('admin.users.index'))->assertForbidden();
    $this->actingAs($admin)->get(route('admin.users.index'))->assertOk()->assertInertia(fn ($p) => $p->component('admin/users/index')->has('users.data', 5));
    $this->actingAs($admin)->get(route('admin.users.index', ['search' => 'qwertyna']))->assertInertia(fn ($p) => $p->has('users.data', 1));
    $this->actingAs($admin)->get(route('admin.users.index', ['status' => 'pending']))->assertInertia(fn ($p) => $p->has('users.data', 1)->where('users.data.0.name', 'Rina Qwertyna'));
    // Unverified covers users without PNL education: "Tanpa Profil", the admin and the non-admin from the 403 check.
    $this->actingAs($admin)->get(route('admin.users.index', ['status' => 'unverified']))->assertInertia(fn ($p) => $p->has('users.data', 3));
    $this->actingAs($admin)->get(route('admin.users.show', $u))->assertOk()->assertInertia(fn ($p) => $p->component('admin/users/show')
        ->where('profile.nim', '1234')->where('profile.alumni_status', 'pending')->has('history'));
});

it('shows audit history for the user on the detail page', function () {
    $u = User::factory()->create();
    $this->actingAs($admin = User::factory()->superAdmin()->create());
    app(AuditLogger::class)->log(AuditAction::UserAdminGranted, $u);
    $this->get(route('admin.users.show', $u))->assertInertia(fn ($p) => $p->has('history', 1)->where('history.0.action', 'user.admin_granted'));
});
