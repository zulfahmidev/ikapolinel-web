<?php

use App\Models\News;
use App\Models\User;

// The browser test server does not parse multipart uploads, so these tests
// check the cropped file made in the browser; storing it on the server is
// covered by tests/Feature/Content/UploadTest.php.

/**
 * Picks a generated PNG in the file input at `$selector`. The browser runs
 * outside this process, so files are made in the page instead of attached.
 */
function pickImage(mixed $page, string $selector, int $width, int $height): void
{
    $page->script(sprintf(<<<'JS'
        async () => {
            const canvas = document.createElement('canvas');
            canvas.width = %d;
            canvas.height = %d;
            const context = canvas.getContext('2d');
            context.fillStyle = 'red';
            context.fillRect(0, 0, canvas.width, canvas.height);
            const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
            const transfer = new DataTransfer();
            transfer.items.add(new File([blob], 'image.png', { type: 'image/png' }));
            const input = document.querySelector(%s);
            input.files = transfer.files;
            input.dispatchEvent(new Event('change', { bubbles: true }));
        }
        JS, $width, $height, json_encode($selector)));
}

/**
 * @return array{0: int, 1: int} Natural size of the cropped preview image.
 */
function previewSize(mixed $page, string $selector): array
{
    return $page->script(sprintf(<<<'JS'
        async () => {
            const image = document.querySelector(%s);
            await image.decode();
            return [image.naturalWidth, image.naturalHeight];
        }
        JS, json_encode($selector)));
}

it('crops an admin cover to its ratio and size before upload', function (int $width, int $height) {
    $this->actingAs(User::factory()->admin()->create());

    $page = visit('/admin/news/create')->resize($width, $height);

    pickImage($page, '#cover', 2400, 1000);

    $page->assertSee('Sesuaikan gambar')
        ->screenshot(filename: "image-crop-admin-{$width}")
        ->press('Gunakan gambar')
        ->assertDontSee('Sesuaikan gambar')
        ->assertNoJavaScriptErrors();

    expect(previewSize($page, 'img[src^="blob:"]'))->toBe([1600, 900]);
})->with([[360, 740], [1280, 800]]);

it('crops an editor image with the chosen ratio and inserts it with its size', function () {
    $this->actingAs(User::factory()->admin()->create());

    $page = visit('/admin/news/create')
        ->resize(1280, 800)
        ->fill('#title', 'Berita Bergambar')
        ->fill('#excerpt', 'Ringkasan berita.')
        ->fill('#content', 'Isi berita.');

    // Answer the upload in the page and remember what was sent.
    $page->script(<<<'JS'
        () => {
            const fetch = window.fetch;
            window.fetch = async (url, options) => {
                if (!String(url).includes('/admin/uploads/images')) {
                    return fetch(url, options);
                }
                const file = options.body.get('image');
                const bitmap = await createImageBitmap(file);
                window.uploaded = [file.type, bitmap.width, bitmap.height];
                return new Response(JSON.stringify({ url: '/storage/editor/a.webp', width: bitmap.width, height: bitmap.height }), {
                    headers: { 'Content-Type': 'application/json' },
                });
            };
        }
        JS);

    $page->press('[aria-label="Gambar"]');
    pickImage($page, '[role="dialog"] input[type="file"]', 1200, 900);

    $page->click('[role="dialog"] button:has-text("1:1")')
        ->screenshot(filename: 'image-crop-editor')
        ->press('Unggah & sisipkan')
        ->assertDontSee('Sisipkan gambar');

    expect($page->script('() => window.uploaded'))->toBe(['image/webp', 900, 900]);

    $page->press('form button[type="submit"]:visible >> nth=0')
        ->assertSee('Berita berhasil dibuat.')
        ->assertNoJavaScriptErrors();

    expect(News::query()->firstOrFail()->content)
        ->toContain('<img loading="lazy" decoding="async" src="/storage/editor/a.webp"', 'width="900"', 'height="900"');
});

it('crops a profile photo on the site', function (int $width, int $height) {
    $this->actingAs(User::factory()->create(['name' => 'Rina Amelia']));

    $page = visit('/profile')
        ->resize($width, $height)
        ->press('Edit profil');

    pickImage($page, '#profile-photo', 1200, 800);

    $page->assertSee('Sesuaikan gambar')
        ->screenshot(filename: "image-crop-profile-{$width}")
        ->press('Gunakan gambar')
        ->assertDontSee('Sesuaikan gambar')
        ->assertNoJavaScriptErrors();

    expect(previewSize($page, '[role="dialog"] .rounded-full > img[src^="blob:"]'))->toBe([400, 400]);
})->with([[360, 740], [1280, 800]]);
