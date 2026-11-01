<?php

use App\Models\Community;
use App\Models\News;

// Review Focus #5
it('generates unique slugs and keeps them on title change', function () {
    $a = News::factory()->create(['title' => 'Reuni Akbar 2026']);
    $b = News::factory()->create(['title' => 'Reuni Akbar 2026']);
    expect($a->slug)->toBe('reuni-akbar-2026')->and($b->slug)->toBe('reuni-akbar-2026-2');
    $a->update(['title' => 'Reuni Akbar IKAPNL']);
    expect($a->fresh()->slug)->toBe('reuni-akbar-2026');
});

it('builds community slugs from the name and counts soft-deleted rows', function () {
    $a = Community::factory()->create(['name' => 'Alumni Teknik Sipil']);
    $a->delete();
    $b = Community::factory()->create(['name' => 'Alumni Teknik Sipil']);
    expect($a->slug)->toBe('alumni-teknik-sipil')->and($b->slug)->toBe('alumni-teknik-sipil-2');
});

it('keeps a slug the admin typed and makes it unique', function () {
    News::factory()->create(['slug' => 'kabar']);
    $news = News::factory()->create(['title' => 'Lain', 'slug' => 'kabar']);
    expect($news->slug)->toBe('kabar-2');
});
