<?php

use App\Enums\CommunityJoinMode;
use App\Enums\CommunityMemberRole;
use App\Enums\CommunityMemberStatus;
use App\Models\Community;
use App\Models\CommunityCategory;
use App\Models\CommunityMember;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

function communityWithAdmin(array $attributes = []): array
{
    $c = Community::factory()->create($attributes);
    $admin = CommunityMember::factory()->for($c)->for(User::factory()->verifiedAlumni())->admin()->create();

    return [$c, $admin->user];
}

it('shows the settings tab only to admins of that community', function () {
    [$c, $admin] = communityWithAdmin();
    [, $otherAdmin] = communityWithAdmin();
    $member = CommunityMember::factory()->for($c)->create()->user;

    $this->actingAs($admin)->get(route('communities.show', [$c, 'tab' => 'settings']))
        ->assertInertia(fn ($p) => $p->where('tab', 'settings')->where('manage.join_mode', 'open')->has('manage.requests')->has('manage.admins', 1));

    foreach ([$member, $otherAdmin, User::factory()->admin()->create()] as $viewer) {
        $this->actingAs($viewer)->get(route('communities.show', [$c, 'tab' => 'settings']))
            ->assertInertia(fn ($p) => $p->where('tab', 'profile')->where('manage', null));
    }
    auth()->logout();
    $this->get(route('communities.show', [$c, 'tab' => 'settings']))->assertInertia(fn ($p) => $p->where('manage', null));
});

it('updates profile fields and ignores name, slug and category', function () {
    Storage::fake('public');
    $category = CommunityCategory::factory()->create();
    [$c, $admin] = communityWithAdmin(['name' => 'Komunitas Asli', 'community_category_id' => $category->id]);
    $slug = $c->slug;

    $this->actingAs($admin)->put(route('communities.settings.profile', $c), [
        'name' => 'Diubah', 'slug' => 'diubah', 'community_category_id' => CommunityCategory::factory()->create()->id,
        'summary' => 'Ringkasan baru', 'content' => '<p>Isi</p>', 'contact_email' => 'humas@pnl.ac.id', 'contact_phone' => '0812',
        'social_links' => ['instagram' => 'https://instagram.com/x'],
        'profile_photo' => UploadedFile::fake()->image('p.png', 600, 600),
    ])->assertRedirect()->assertSessionHasNoErrors();

    $c->refresh();
    expect($c->name)->toBe('Komunitas Asli')->and($c->slug)->toBe($slug)->and($c->community_category_id)->toBe($category->id)
        ->and($c->summary)->toBe('Ringkasan baru')->and($c->contact_email)->toBe('humas@pnl.ac.id')
        ->and($c->social_links)->toBe(['instagram' => 'https://instagram.com/x']);
    Storage::disk('public')->assertExists($c->profile_photo_path);
});

it('sanitizes profile content', function () {
    [$c, $admin] = communityWithAdmin();

    $this->actingAs($admin)->put(route('communities.settings.profile', $c), [
        'summary' => 'Ringkas', 'content' => '<h2>Profil</h2><script>alert(1)</script>',
    ])->assertSessionHasNoErrors();

    expect($c->refresh()->content)->toBe('<h2>Profil</h2>');
});

it('switches join mode and leaves pending rows pending', function () {
    [$c, $admin] = communityWithAdmin(['join_mode' => 'approval']);
    $pending = CommunityMember::factory()->for($c)->pending()->create();

    $this->actingAs($admin)->put(route('communities.settings.join-mode', $c), ['join_mode' => 'open'])->assertSessionHasNoErrors();

    expect($c->refresh()->join_mode)->toBe(CommunityJoinMode::Open)
        ->and($pending->refresh()->status)->toBe(CommunityMemberStatus::Pending);
});

it('approves and rejects requests', function () {
    [$c, $admin] = communityWithAdmin(['join_mode' => 'approval']);
    $a = CommunityMember::factory()->for($c)->pending()->create();
    $b = CommunityMember::factory()->for($c)->pending()->create();

    $this->actingAs($admin)->get(route('communities.show', [$c, 'tab' => 'settings']))->assertInertia(fn ($p) => $p->has('manage.requests', 2));
    $this->actingAs($admin)->post(route('communities.members.approve', [$c, $a]))->assertRedirect();
    $this->actingAs($admin)->delete(route('communities.members.reject', [$c, $b]))->assertRedirect();

    expect($a->refresh()->status)->toBe(CommunityMemberStatus::Active)->and(CommunityMember::find($b->id))->toBeNull();
});

it('promotes and demotes via admins endpoints', function () {
    [$c, $admin] = communityWithAdmin();
    $member = CommunityMember::factory()->for($c)->create();

    $this->actingAs($admin)->post(route('communities.admins.store', $c), ['member_id' => $member->id])->assertSessionHasNoErrors();
    expect($member->refresh()->role)->toBe(CommunityMemberRole::Admin);

    $this->actingAs($admin)->delete(route('communities.admins.destroy', [$c, $member]))->assertRedirect();
    expect($member->refresh()->role)->toBe(CommunityMemberRole::Member)->and(CommunityMember::find($member->id))->not->toBeNull();
});

it('search returns only active non-admin members', function () {
    [$c, $admin] = communityWithAdmin();
    $hit = CommunityMember::factory()->for($c)->for(User::factory()->state(['name' => 'Rahmat Hidayat']))->create();
    CommunityMember::factory()->for($c)->for(User::factory()->state(['name' => 'Rahmat Pending']))->pending()->create();
    CommunityMember::factory()->for($c)->for(User::factory()->state(['name' => 'Rahmat Admin']))->admin()->create();
    CommunityMember::factory()->for(Community::factory())->for(User::factory()->state(['name' => 'Rahmat Lain']))->create();

    $this->actingAs($admin)->getJson(route('communities.members.search', [$c, 'q' => 'rahmat']))
        ->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $hit->id)->assertJsonPath('0.name', 'Rahmat Hidayat');
});

it('refuses to promote a pending row or a row of another community', function () {
    [$c, $admin] = communityWithAdmin();
    $pending = CommunityMember::factory()->for($c)->pending()->create();
    $other = CommunityMember::factory()->create();

    $this->actingAs($admin)->post(route('communities.admins.store', $c), ['member_id' => $pending->id])->assertSessionHasErrors('member_id');
    $this->actingAs($admin)->post(route('communities.admins.store', $c), ['member_id' => $other->id])->assertSessionHasErrors('member_id');

    expect($pending->refresh()->role)->toBe(CommunityMemberRole::Member)->and($other->refresh()->role)->toBe(CommunityMemberRole::Member);
});

it('lets the last admin demote themselves', function () {
    [$c, $admin] = communityWithAdmin();
    $row = $c->membershipOf($admin);

    $this->actingAs($admin)->delete(route('communities.admins.destroy', [$c, $row]))->assertRedirect();

    expect($row->refresh()->role)->toBe(CommunityMemberRole::Member)->and($c->isAdminedBy($admin))->toBeFalse();
});

it('404s every action for non-admins and for rows of another community', function () {
    [$c, $admin] = communityWithAdmin();
    $member = CommunityMember::factory()->for($c)->create();
    $pending = CommunityMember::factory()->for($c)->pending()->create();
    $foreign = CommunityMember::factory()->pending()->create();

    $this->actingAs($member->user);
    $this->put(route('communities.settings.profile', $c), ['summary' => 'x'])->assertNotFound();
    $this->put(route('communities.settings.join-mode', $c), ['join_mode' => 'approval'])->assertNotFound();
    $this->post(route('communities.members.approve', [$c, $pending]))->assertNotFound();
    $this->delete(route('communities.members.reject', [$c, $pending]))->assertNotFound();
    $this->post(route('communities.admins.store', $c), ['member_id' => $member->id])->assertNotFound();
    $this->delete(route('communities.admins.destroy', [$c, $member]))->assertNotFound();
    $this->getJson(route('communities.members.search', [$c, 'q' => 'a']))->assertNotFound();
    $this->post(route('communities.uploads.images', $c), ['image' => UploadedFile::fake()->image('a.png')])->assertNotFound();

    $this->actingAs($admin);
    $this->post(route('communities.members.approve', [$c, $foreign]))->assertNotFound();
    expect($foreign->refresh()->status)->toBe(CommunityMemberStatus::Pending);
});

it('accepts editor image uploads from community admins', function () {
    Storage::fake('public');
    [$c, $admin] = communityWithAdmin();

    $this->actingAs($admin)->post(route('communities.uploads.images', $c), ['image' => UploadedFile::fake()->image('a.png', 800, 600)])
        ->assertOk()->assertJsonStructure(['url', 'width', 'height']);
});

it('flags whether settings rows link to a viewable profile', function () {
    [$c, $admin] = communityWithAdmin(['join_mode' => 'approval']);
    $hidden = CommunityMember::factory()->for($c)->for(User::factory())->pending()->create();
    $plain = CommunityMember::factory()->for($c)->for(User::factory()->state(['name' => 'Zulkifli Biasa']))->create();

    $this->actingAs($admin)->get(route('communities.show', [$c, 'tab' => 'settings']))
        ->assertInertia(fn ($p) => $p->where('manage.requests.0.id', $hidden->id)
            ->where('manage.requests.0.can_view_profile', false)
            ->where('manage.admins.0.can_view_profile', true));

    $this->actingAs($admin)->getJson(route('communities.members.search', [$c, 'q' => 'zulkifli']))
        ->assertJsonPath('0.id', $plain->id)->assertJsonPath('0.can_view_profile', false);
});

it('opens the requested settings section', function () {
    [$c, $admin] = communityWithAdmin();
    $this->actingAs($admin);

    $this->get(route('communities.show', [$c, 'tab' => 'settings']))->assertInertia(fn ($p) => $p->where('settingsSection', 'general'));
    $this->get(route('communities.show', [$c, 'tab' => 'settings', 'section' => 'requests']))->assertInertia(fn ($p) => $p->where('settingsSection', 'requests'));
    $this->get(route('communities.show', [$c, 'tab' => 'settings', 'section' => 'admins']))->assertInertia(fn ($p) => $p->where('settingsSection', 'admins'));
    $this->get(route('communities.show', [$c, 'tab' => 'settings', 'section' => 'x']))->assertInertia(fn ($p) => $p->where('settingsSection', 'general'));
});
