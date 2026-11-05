<?php

use App\Enums\ImagePreset;
use App\Models\News;
use App\Models\User;
use App\Services\ImageUploadService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

it('stores uploaded images as webp under directory', function () {
    Storage::fake('public');
    $this->actingAs(User::factory()->admin()->create())
        ->post(route('admin.uploads.images.store'), ['image' => UploadedFile::fake()->image('a.jpg', 3000, 2000)])
        ->assertOk()->assertExactJson(['url' => '/storage/'.Storage::disk('public')->allFiles('editor')[0], 'width' => 1600, 'height' => 1067]);
    expect(Storage::disk('public')->allFiles('editor'))->toHaveCount(1);
});

it('keeps the ratio of editor images and scales them down to the preset width', function () {
    Storage::fake('public');
    $images = app(ImageUploadService::class);
    $path = $images->store(UploadedFile::fake()->image('a.png', 3000, 1500), ImagePreset::EditorImage);
    expect($path)->toStartWith('editor/')->toEndWith('.webp')
        ->and($images->size($path))->toBe([1600, 800])
        ->and($images->size($images->store(UploadedFile::fake()->image('b.png', 800, 600), ImagePreset::EditorImage)))->toBe([800, 600]);
});

it('crops fixed-ratio presets to their ratio and scales them down, never up', function (ImagePreset $preset, array $source, array $expected) {
    Storage::fake('public');
    $images = app(ImageUploadService::class);
    $path = $images->store(UploadedFile::fake()->image('a.jpg', ...$source), $preset);
    expect($path)->toStartWith($preset->directory().'/')->toEndWith('.webp')
        ->and($images->size($path))->toBe($expected);
})->with([
    'news cover, too wide' => [ImagePreset::NewsCover, [3000, 1000], [1600, 900]],
    'event cover, too tall' => [ImagePreset::EventCover, [2000, 2000], [1600, 900]],
    'community cover' => [ImagePreset::CommunityCover, [1800, 900], [1500, 500]],
    'community photo' => [ImagePreset::CommunityPhoto, [1000, 800], [600, 600]],
    'company logo, small' => [ImagePreset::CompanyLogo, [300, 200], [200, 200]],
    'profile photo' => [ImagePreset::ProfilePhoto, [900, 900], [400, 400]],
    'profile cover' => [ImagePreset::ProfileCover, [2000, 500], [1584, 396]],
]);

it('rejects non-images, oversized files and non-admins', function () {
    Storage::fake('public');
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->postJson(route('admin.uploads.images.store'), ['image' => UploadedFile::fake()->create('a.pdf', 10, 'application/pdf')])->assertUnprocessable();
    $this->actingAs($admin)->postJson(route('admin.uploads.images.store'), ['image' => UploadedFile::fake()->image('a.jpg')->size(5000)])->assertUnprocessable();
    $this->actingAs(User::factory()->create())->postJson(route('admin.uploads.images.store'), ['image' => UploadedFile::fake()->image('a.jpg')])->assertForbidden();
});

it('returns a host-independent public url or null', function () {
    config(['app.url' => 'https://ikapnl.example', 'filesystems.disks.public.url' => 'https://ikapnl.example/storage']);
    expect(app(ImageUploadService::class)->url(null))->toBeNull()
        ->and(app(ImageUploadService::class)->url('news/a.webp'))->toBe('/storage/news/a.webp');
});

it('gives model image urls without the host so they survive a domain change', function () {
    config(['filesystems.disks.public.url' => 'https://ikapnl.example/storage']);
    $news = News::factory()->make(['cover_path' => 'news/a.webp']);
    expect($news->coverUrl())->toBe('/storage/news/a.webp');
});
