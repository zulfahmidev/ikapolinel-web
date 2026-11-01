<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Encoders\WebpEncoder;
use Intervention\Image\ImageManager;

/**
 * Stores uploaded images on the `public` disk as WebP, scaled down to a
 * maximum width (never up). Validation (type, size) happens in the request.
 */
class ImageUploadService
{
    private const DISK = 'public';

    public function __construct(private ImageManager $images) {}

    /**
     * @return string Path on the public disk, e.g. `news/9b1d….webp`.
     */
    public function store(UploadedFile $file, string $directory, int $maxWidth = 1600): string
    {
        $encoded = $this->images
            ->decodePath($file->getRealPath())
            ->scaleDown(width: $maxWidth)
            ->encode(new WebpEncoder(quality: 82));

        $path = trim($directory, '/').'/'.Str::uuid().'.webp';
        Storage::disk(self::DISK)->put($path, $encoded->toString());

        return $path;
    }

    /**
     * Crop to exactly `$width`×`$height` (centre), e.g. 400×400 profile
     * photos and 1584×396 profile covers.
     *
     * @return string Path on the public disk.
     */
    public function storeCropped(UploadedFile $file, string $directory, int $width, int $height): string
    {
        $encoded = $this->images
            ->decodePath($file->getRealPath())
            ->cover($width, $height)
            ->encode(new WebpEncoder(quality: 82));

        $path = trim($directory, '/').'/'.Str::uuid().'.webp';
        Storage::disk(self::DISK)->put($path, $encoded->toString());

        return $path;
    }

    /**
     * Root-relative URL (e.g. `/storage/news/a.webp`), so stored rich text
     * and props keep working when the site's domain changes.
     */
    public function url(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        $url = Storage::disk(self::DISK)->url($path);

        return parse_url($url, PHP_URL_PATH) ?: $url;
    }

    public function delete(?string $path): void
    {
        if ($path) {
            Storage::disk(self::DISK)->delete($path);
        }
    }
}
