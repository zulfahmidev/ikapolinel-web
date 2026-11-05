<?php

use App\Models\Community;
use App\Models\CommunityCategory;

it('filters communities by category and searches by name', function () {
    $regional = CommunityCategory::factory()->create(['name' => 'Regional']);
    CommunityCategory::factory()->create(['name' => 'Jurusan']);
    Community::factory()->for($regional, 'category')->create(['name' => 'IKAPNL Jabodetabek']);
    Community::factory()->for($regional, 'category')->create(['name' => 'IKAPNL Medan']);
    Community::factory()->create(['name' => 'Alumni Mesin']);

    visit('/communities')
        ->assertSeeIn('#main-content', 'Alumni Mesin')
        ->select('select[aria-label="Kategori komunitas"]', 'regional')
        ->assertQueryStringHas('category', 'regional')
        ->assertSeeIn('#main-content', 'IKAPNL Medan')
        ->assertDontSeeIn('#main-content', 'Alumni Mesin')
        ->type('input[type="search"]', 'Jabodetabek')
        ->press('Cari')
        ->assertQueryStringHas('search', 'Jabodetabek')
        ->assertSeeIn('#main-content', 'IKAPNL Jabodetabek')
        ->assertDontSeeIn('#main-content', 'IKAPNL Medan')
        ->press('Hapus filter')
        ->assertSeeIn('#main-content', 'Alumni Mesin')
        ->assertNoJavaScriptErrors();
});
