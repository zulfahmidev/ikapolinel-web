<?php

use App\Enums\CommunityPostOrigin;
use App\Models\Community;
use App\Models\CommunityCategory;
use App\Models\CommunityMember;
use App\Models\News;
use App\Models\User;

it('lets a community admin create news from the community page', function (int $width, int $height) {
    $community = Community::factory()->create(['name' => 'Alumni Teknik Sipil']);
    $admin = CommunityMember::factory()->for($community)->for(User::factory()->verifiedAlumni())->admin()->create()->user;
    $this->actingAs($admin);

    visit("/communities/{$community->slug}?tab=news")
        ->resize($width, $height)
        ->click('Buat berita')
        ->assertPathEndsWith('/news/create')
        ->fill('#news-title', 'Reuni Sipil 2026')
        ->fill('#news-excerpt', 'Reuni lintas angkatan.')
        ->fill('#news-content', 'Reuni digelar di aula kampus.')
        ->press('Simpan berita')
        ->assertSee('Berita berhasil dibuat.')
        ->assertSee('Reuni Sipil 2026')
        ->assertNoJavaScriptErrors();

    $news = News::query()->sole();
    expect($news->originIn($community))->toBe(CommunityPostOrigin::Community)
        ->and($news->content)->toContain('Reuni digelar di aula kampus.');
})->with([[360, 740], [1280, 800]]);

it('lets an alumnus apply to join a community', function () {
    $community = Community::factory()->create(['join_mode' => 'approval']);
    $alumnus = User::factory()->verifiedAlumni()->create();
    $this->actingAs($alumnus);

    visit("/communities/{$community->slug}")
        ->resize(360, 740)
        ->press('Ajukan gabung')
        ->assertSee('Menunggu persetujuan')
        ->assertNoJavaScriptErrors();

    expect($community->membershipOf($alumnus))->not->toBeNull();
});

it('has no horizontal scroll on community admin pages', function (int $width, int $height) {
    $community = Community::factory()->create();
    $admin = CommunityMember::factory()->for($community)->for(User::factory()->verifiedAlumni())->admin()->create()->user;
    CommunityMember::factory()->for($community)->for(User::factory()->verifiedAlumni())->pending()->create();
    $own = News::factory()->published()->create();
    $own->linkToCommunity($community, CommunityPostOrigin::Community);
    $this->actingAs($admin);

    foreach (['?tab=structure', '?tab=news', '?tab=events', '?tab=members', '?tab=settings', '/news/create', '/events/create', "/news/{$own->slug}/edit"] as $suffix) {
        visit("/communities/{$community->slug}{$suffix}")->resize($width, $height)->assertScript('document.documentElement.scrollWidth <= window.innerWidth')->assertNoJavaScriptErrors();
    }
})->with([[360, 740], [768, 1024], [1024, 768], [1280, 800]]);

it('lets a site admin appoint a community admin from the members tab', function (int $width, int $height) {
    $community = Community::factory()->create();
    $member = CommunityMember::factory()->for($community)->for(User::factory()->state(['name' => 'Citra Lestari']))->create();
    $this->actingAs(User::factory()->admin()->create());

    visit("/admin/communities/{$community->id}/edit")
        ->resize($width, $height)
        ->click('[role="tab"] >> nth=2')
        ->assertSee('Citra Lestari')
        ->assertQueryStringHas('tab', 'members')
        ->press('Jadikan admin')
        ->assertSee('Peran anggota berhasil diperbarui.')
        ->assertScript('document.documentElement.scrollWidth <= window.innerWidth')
        ->assertNoJavaScriptErrors();

    expect($community->isAdminedBy($member->user))->toBeTrue();
})->with([[360, 740], [1280, 800]]);

it('saves contact details from their own tab and shows errors there', function (int $width, int $height) {
    $community = Community::factory()->for(CommunityCategory::factory(), 'category')->create();
    $this->actingAs(User::factory()->admin()->create());

    visit("/admin/communities/{$community->id}/edit?tab=contact")
        ->resize($width, $height)
        ->fill('#contact_email', 'bukan-email')
        ->click('[role="tab"] >> nth=0')
        ->assertMissing('#contact_email')
        ->press('Simpan')
        ->assertVisible('#contact_email')
        ->assertAttribute('#contact_email', 'aria-invalid', 'true')
        ->fill('#contact_email', 'humas@pnl.ac.id')
        ->press('Simpan')
        ->assertSee('Komunitas berhasil diperbarui.')
        ->assertScript('document.documentElement.scrollWidth <= window.innerWidth')
        ->assertNoJavaScriptErrors();

    expect($community->refresh()->contact_email)->toBe('humas@pnl.ac.id');
})->with([[360, 740], [1280, 800]]);

it('splits the community settings tab into sections', function (int $width, int $height) {
    $community = Community::factory()->create(['join_mode' => 'approval']);
    $admin = CommunityMember::factory()->for($community)->for(User::factory()->verifiedAlumni()->state(['name' => 'Rahmat Hidayat']))->admin()->create()->user;
    $applicant = CommunityMember::factory()->for($community)->for(User::factory()->verifiedAlumni()->state(['name' => 'Budi Pengaju']))->pending()->create();
    $this->actingAs($admin);

    visit("/communities/{$community->slug}?tab=settings")
        ->resize($width, $height)
        ->assertSee('Profil komunitas')
        ->assertDontSee('Budi Pengaju')
        ->click('nav[aria-label="Bagian pengaturan"] button >> nth=1')
        ->assertQueryStringHas('section', 'requests')
        ->assertSee('Budi Pengaju')
        ->press('Setujui')
        ->assertSee('Permintaan bergabung disetujui.')
        ->click('nav[aria-label="Bagian pengaturan"] button >> nth=2')
        ->assertQueryStringHas('section', 'admins')
        ->assertSee('Rahmat Hidayat')
        ->assertScript('document.documentElement.scrollWidth <= window.innerWidth')
        ->assertNoJavaScriptErrors();

    expect($applicant->refresh()->isActive())->toBeTrue();
})->with([[360, 740], [1280, 800]]);

it('keeps the active community tab visible on phones', function () {
    $community = Community::factory()->create();
    $admin = CommunityMember::factory()->for($community)->for(User::factory()->verifiedAlumni())->admin()->create()->user;
    $this->actingAs($admin);

    $fullyVisible = <<<'JS'
        (() => {
            const tab = document.querySelector('[role="tab"][data-state="active"]');
            const list = tab.closest('[role="tablist"]').getBoundingClientRect();
            const box = tab.getBoundingClientRect();
            return box.left >= list.left - 1 && box.right <= list.right + 1;
        })()
        JS;

    visit("/communities/{$community->slug}?tab=settings")
        ->resize(360, 740)
        ->assertScript($fullyVisible)
        ->click('[role="tab"] >> nth=0')
        ->assertScript($fullyVisible)
        ->assertNoJavaScriptErrors();
});

it('shows a flash toast once, not again on later tab clicks', function () {
    $community = Community::factory()->create();
    $admin = CommunityMember::factory()->for($community)->for(User::factory()->verifiedAlumni())->admin()->create()->user;
    $this->actingAs($admin);

    visit("/communities/{$community->slug}?tab=settings")
        ->resize(1280, 800)
        ->press('Simpan profil')
        ->assertSee('Profil komunitas berhasil diperbarui.')
        ->click('[role="tab"] >> nth=1')
        ->click('[role="tab"] >> nth=2')
        ->click('[role="tab"] >> nth=0')
        ->assertScript("[...document.querySelectorAll('[aria-live=\"polite\"] *')].filter((el) => el.childElementCount === 0 && el.textContent.includes('Profil komunitas berhasil diperbarui.')).length", 1)
        ->assertNoJavaScriptErrors();
});

it('spaces the community header evenly', function () {
    $community = Community::factory()->for(CommunityCategory::factory(), 'category')->create();
    $this->actingAs(User::factory()->create()); // cannot join: no membership button

    $page = visit("/communities/{$community->slug}")->resize(1024, 768);

    // Cover sits below the navbar with all corners rounded, not flush against it.
    $page->assertScript(<<<'JS'
        (() => {
            const cover = document.querySelector('main .aspect-\\[3\\/1\\]');
            const nav = document.querySelector('header');
            return cover.getBoundingClientRect().top - nav.getBoundingClientRect().bottom >= 16
                && getComputedStyle(cover).borderTopLeftRadius !== '0px';
        })()
        JS);

    // Without a membership button the tabs follow the meta line closely.
    $page->assertScript(<<<'JS'
        (() => {
            const meta = [...document.querySelectorAll('main p')].find((p) => p.textContent.includes('anggota'));
            const tabs = document.querySelector('[role="tablist"]');
            return tabs.getBoundingClientRect().top - meta.getBoundingClientRect().bottom <= 40;
        })()
        JS);
});

it('keeps the active tab visible after the window narrows', function () {
    $community = Community::factory()->create();

    visit("/communities/{$community->slug}?tab=members")
        ->resize(360, 740)
        ->wait(0.3)
        ->assertScript(<<<'JS'
            (() => {
                const tab = document.querySelector('[role="tab"][data-state="active"]');
                const list = tab.closest('[role="tablist"]').getBoundingClientRect();
                const box = tab.getBoundingClientRect();
                return box.left >= list.left - 1 && box.right <= list.right + 1;
            })()
            JS);
});
