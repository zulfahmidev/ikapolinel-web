<?php

namespace App\Models;

use App\Enums\Gender;
use App\Services\ImageUploadService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One per user; created on first access through User::profileOrCreate().
 *
 * @property int $id
 * @property int $user_id
 * @property string|null $photo_path
 * @property string|null $cover_path
 * @property string|null $headline
 * @property string|null $about
 * @property string|null $city
 * @property string|null $province
 * @property Gender|null $gender
 * @property CarbonImmutable|null $birth_date
 * @property string|null $phone
 * @property string|null $linkedin_url
 * @property string|null $website_url
 * @property array<string, string>|null $social_links
 * @property list<string>|null $skills
 * @property bool $show_email
 * @property bool $show_phone
 * @property bool $show_in_directory
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
#[Fillable(['photo_path', 'cover_path', 'headline', 'about', 'city', 'province', 'gender', 'birth_date', 'phone', 'linkedin_url', 'website_url', 'social_links', 'skills', 'show_email', 'show_phone', 'show_in_directory'])]
class Profile extends Model
{
    protected $attributes = [
        'show_email' => false,
        'show_phone' => false,
        'show_in_directory' => true,
    ];

    protected function casts(): array
    {
        return [
            'gender' => Gender::class,
            'birth_date' => 'date',
            'social_links' => 'array',
            'skills' => 'array',
            'show_email' => 'boolean',
            'show_phone' => 'boolean',
            'show_in_directory' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function photoUrl(): ?string
    {
        return app(ImageUploadService::class)->url($this->photo_path);
    }

    public function coverUrl(): ?string
    {
        return app(ImageUploadService::class)->url($this->cover_path);
    }
}
