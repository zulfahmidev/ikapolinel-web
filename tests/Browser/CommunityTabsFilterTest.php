<?php

use App\Models\Community;
use App\Models\Event;
use App\Models\News;

it('searches news and filters events inside a community page', function () {
    $c = Community::factory()->create(['name' => 'Alumni Sipil']);
    News::factory()->published()->create(['title' => 'Lowongan Insinyur'])->syncCommunities([$c->id]);
    News::factory()->published()->create(['title' => 'Kabar Reuni'])->syncCommunities([$c->id]);
    Event::factory()->published()->create(['title' => 'Webinar Karier', 'location_type' => 'online', 'starts_at' => now()->addDay(), 'ends_at' => now()->addDay()->addHour()])->syncCommunities([$c->id]);
    Event::factory()->published()->create(['title' => 'Temu Kangen', 'location_type' => 'offline', 'starts_at' => now()->addDays(2), 'ends_at' => now()->addDays(2)->addHour()])->syncCommunities([$c->id]);

    visit("/communities/{$c->slug}?tab=news")
        ->assertSeeIn('#main-content', 'Kabar Reuni')
        ->type('input[type="search"]', 'Insinyur')
        ->press('Cari')
        ->assertQueryStringHas('news_search', 'Insinyur')
        ->assertSeeIn('#main-content', 'Lowongan Insinyur')
        ->assertDontSeeIn('#main-content', 'Kabar Reuni')
        ->click('[role="tab"]:last-child')
        ->assertSeeIn('#main-content', 'Temu Kangen')
        ->select('select[aria-label="Tipe lokasi"]', 'online')
        ->assertQueryStringHas('events_location', 'online')
        ->assertSeeIn('#main-content', 'Webinar Karier')
        ->assertDontSeeIn('#main-content', 'Temu Kangen')
        ->assertNoJavaScriptErrors();
});
