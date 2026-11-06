<?php

use App\Models\Community;
use App\Models\CommunityMember;
use App\Models\User;

it('lets a community admin build the structure from the community page', function (int $width, int $height) {
    $community = Community::factory()->create();
    $admin = CommunityMember::factory()->for($community)->for(User::factory()->verifiedAlumni()->state(['name' => 'Zulfahmi']))->admin()->create()->user;
    $this->actingAs($admin);

    visit("/communities/{$community->slug}?tab=structure")
        ->resize($width, $height)
        ->click('Tambah struktural')
        ->fill('#community-position-name', 'Ketua Umum')
        ->press('Simpan')
        ->assertSee('Struktural berhasil ditambahkan.')
        ->click('Tambah pengurus')
        ->fill('#community-position-member-search', 'Zulf')
        ->press('Pilih')
        ->assertSee('Pengurus berhasil ditambahkan.')
        ->assertNoJavaScriptErrors();

    $position = $community->positions()->sole();
    expect($position->name)->toBe('Ketua Umum')
        ->and($position->holders()->sole()->member->user_id)->toBe($admin->id);
})->with([[360, 740], [1280, 800]]);

it('shows the board to guests, with the about part in the left column on desktop', function () {
    $community = Community::factory()->create(['summary' => 'Komunitas alumni TIK.']);
    $chair = $community->positions()->create(['name' => 'Ketua Umum']);
    $head = $community->positions()->create(['name' => 'Kabid Pemrograman', 'sort_order' => 1]);
    $staff = $community->positions()->create(['name' => 'Anggota Bidang Pemrograman', 'parent_id' => $head->id]);
    foreach ([[$chair, 'Zulfahmi'], [$head, 'Udin'], [$staff, 'Rizka']] as [$position, $name]) {
        $member = CommunityMember::factory()->for($community)->for(User::factory()->state(['name' => $name]))->create();
        $position->holders()->create(['community_member_id' => $member->id]);
    }

    // Desktop: no "Tentang" tab; the board is the default tab.
    visit("/communities/{$community->slug}")
        ->resize(1280, 800)
        ->assertSee('Komunitas alumni TIK.')
        ->assertScript("![...document.querySelectorAll('[role=tab]')].some((tab) => tab.textContent.trim() === 'Tentang')")
        ->assertScript("document.querySelector('[role=tab][data-state=active]').textContent.trim() === 'Struktur'")
        ->assertSee('Anggota Bidang Pemrograman')
        ->assertSee('Rizka')
        ->assertNoJavaScriptErrors();

    // Phone: "Tentang" stays the first tab.
    visit("/communities/{$community->slug}")
        ->resize(360, 740)
        ->assertSee('Tentang komunitas')
        ->click('Struktur')
        ->assertSee('Kabid Pemrograman')
        ->assertNoJavaScriptErrors();
});
