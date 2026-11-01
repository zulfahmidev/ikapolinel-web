<?php

use App\Models\News;
use App\Models\User;

it('lets an admin write and publish news with the rich text editor', function (int $width, int $height) {
    $this->actingAs(User::factory()->admin()->create());

    visit('/admin/news/create')
        ->resize($width, $height)
        ->fill('#title', 'Reuni Akbar IKAPNL 2026')
        ->fill('#excerpt', 'Reuni akbar alumni lintas angkatan.')
        ->fill('#content', 'Reuni digelar di aula kampus.')
        ->press('form button[type="submit"]:visible >> nth=0')
        ->assertSee('Berita berhasil dibuat.')
        ->assertPathEndsWith('/edit')
        ->assertNoJavaScriptErrors();

    $news = News::query()->firstOrFail();
    expect($news->slug)->toBe('reuni-akbar-ikapnl-2026')
        ->and($news->content)->toContain('Reuni digelar di aula kampus.');
})->with([[360, 740], [1280, 800]]);
