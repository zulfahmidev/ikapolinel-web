<?php

use App\Support\RichText;

// Review Focus #4
it('strips dangerous html but keeps formatting', function () {
    $clean = RichText::sanitize('<h2>Judul</h2><p onclick="x()">Isi <a href="javascript:alert(1)">a</a> <a href="https://pnl.ac.id">b</a></p><script>alert(1)</script><iframe src="https://x"></iframe><img src="/storage/news/a.webp" onerror="x()"><ul><li>i</li></ul>');
    expect($clean)->toContain('<h2>Judul</h2>', '<ul><li>i</li></ul>', 'href="https://pnl.ac.id"', 'src="/storage/news/a.webp"')
        ->not->toContain('<script', '<iframe', 'onclick', 'onerror', 'javascript:');
});

it('keeps the allowed formatting elements', function () {
    $html = '<h3>a</h3><h4>b</h4><p><strong>c</strong> <em>d</em> <u>e</u> <s>f</s><br></p><ol><li>g</li></ol><blockquote><p>h</p></blockquote><hr><p><a href="mailto:a@b.id">m</a></p>';
    $clean = RichText::sanitize($html);
    expect($clean)->toContain('<h3>a</h3>', '<h4>b</h4>', '<strong>c</strong>', '<em>d</em>', '<u>e</u>', '<s>f</s>', '<ol><li>g</li></ol>', '<blockquote>', '<hr', 'href="mailto:a@b.id"');
});

it('drops headings outside h2-h4 and inline styles', function () {
    $clean = RichText::sanitize('<h1 style="color:red">x</h1><p style="color:red" class="evil">y</p>');
    expect($clean)->not->toContain('<h1', 'style=', 'class=');
});

it('removes empty paragraphs but keeps images and rules', function () {
    $clean = RichText::sanitize('<p>a</p><p></p><p><img src="/storage/editor/a.webp" alt="x"></p><hr><p></p>');
    expect($clean)->not->toContain('<p></p>')->toContain('src="/storage/editor/a.webp" alt="x"', '<hr');
});

it('lazy loads images and keeps their size, also when cleaned again', function () {
    $clean = RichText::sanitize(RichText::sanitize('<p><img src="/storage/editor/a.webp" alt="x" width="1600" height="900" loading="eager"></p>'));
    expect($clean)->toContain('<img loading="lazy" decoding="async" src="/storage/editor/a.webp"', 'width="1600"', 'height="900"')
        ->and(substr_count($clean, 'loading='))->toBe(1);
});
