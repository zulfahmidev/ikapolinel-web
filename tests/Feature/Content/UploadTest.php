<?php

use App\Models\News;
use App\Models\User;
use App\Services\ImageUploadService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

it('stores uploaded images as webp under directory', function () {
    Storage::fake('public');
    $this->actingAs(User::factory()->admin()->create())
        ->post(route('admin.uploads.images.store'), ['image' => UploadedFile::fake()->image('a.jpg', 3000, 2000)])
        ->assertOk()->assertJsonStructure(['url']);
    expect(Storage::disk('public')->allFiles('editor'))->toHaveCount(1);
});

it('resizes to the max width and converts to webp', function () {
    Storage::fake('public');
    $path = app(ImageUploadService::class)->store(UploadedFile::fake()->image('a.png', 3000, 1500), 'news', 1600);
    expect($path)->toStartWith('news/')->toEndWith('.webp');
    [$width, $height] = getimagesizefromstring(Storage::disk('public')->get($path));
    expect($width)->toBe(1600)->and($height)->toBe(800);
});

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
