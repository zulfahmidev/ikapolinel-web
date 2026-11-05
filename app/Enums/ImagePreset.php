<?php

namespace App\Enums;

/**
 * Stored size of each kind of uploaded image (docs/DESIGN.md 10). Presets with
 * a height are centre-cropped to that ratio; the editor image keeps its own
 * ratio. Images are only ever scaled down. Mirrored in `resources/js/lib/image.ts`.
 */
enum ImagePreset: string
{
    case ProfilePhoto = 'profile_photo';
    case ProfileCover = 'profile_cover';
    case NewsCover = 'news_cover';
    case EventCover = 'event_cover';
    case CommunityPhoto = 'community_photo';
    case CommunityCover = 'community_cover';
    case CompanyLogo = 'company_logo';
    case EditorImage = 'editor_image';

    public function directory(): string
    {
        return match ($this) {
            self::ProfilePhoto, self::ProfileCover => 'profiles',
            self::NewsCover => 'news',
            self::EventCover => 'events',
            self::CommunityPhoto, self::CommunityCover => 'communities',
            self::CompanyLogo => 'companies',
            self::EditorImage => 'editor',
        };
    }

    public function width(): int
    {
        return match ($this) {
            self::ProfilePhoto, self::CompanyLogo => 400,
            self::ProfileCover => 1584,
            self::NewsCover, self::EventCover, self::EditorImage => 1600,
            self::CommunityPhoto => 600,
            self::CommunityCover => 1500,
        };
    }

    /** Null when the image keeps its own ratio. */
    public function height(): ?int
    {
        return match ($this) {
            self::ProfilePhoto, self::CompanyLogo => 400,
            self::ProfileCover => 396,
            self::NewsCover, self::EventCover => 900,
            self::CommunityPhoto => 600,
            self::CommunityCover => 500,
            self::EditorImage => null,
        };
    }
}
