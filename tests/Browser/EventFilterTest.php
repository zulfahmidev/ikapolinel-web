<?php

use App\Models\Event;

it('filters events by status and location type', function () {
    Event::factory()->published()->create(['title' => 'Reuni Akbar', 'location_type' => 'offline', 'starts_at' => now()->addDay(), 'ends_at' => now()->addDay()->addHours(2)]);
    Event::factory()->published()->create(['title' => 'Webinar Karier', 'location_type' => 'online', 'starts_at' => now()->addDays(2), 'ends_at' => now()->addDays(2)->addHour()]);
    Event::factory()->published()->create(['title' => 'Temu Kangen Lama', 'location_type' => 'offline', 'starts_at' => now()->subDays(3), 'ends_at' => now()->subDays(3)->addHour()]);

    visit('/events')
        ->assertSeeIn('#main-content', 'Reuni Akbar')
        ->assertDontSeeIn('#main-content', 'Temu Kangen Lama')
        ->select('select[aria-label="Tipe lokasi"]', 'online')
        ->assertQueryStringHas('location', 'online')
        ->assertSeeIn('#main-content', 'Webinar Karier')
        ->assertDontSeeIn('#main-content', 'Reuni Akbar')
        ->press('Hapus filter')
        ->assertSeeIn('#main-content', 'Reuni Akbar')
        ->select('select[aria-label="Status acara"]', 'past')
        ->assertQueryStringHas('status', 'past')
        ->assertSeeIn('#main-content', 'Temu Kangen Lama')
        ->assertDontSeeIn('#main-content', 'Reuni Akbar')
        ->assertNoJavaScriptErrors();
});
