<?php

namespace App\Models;

use App\Enums\RecommendationStatus;
use Carbon\CarbonImmutable;
use Database\Factories\RecommendationRequestFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $alumni_profile_id
 * @property int $recommender_id
 * @property string $recommender_email
 * @property RecommendationStatus $status
 * @property CarbonImmutable|null $responded_at
 * @property CarbonImmutable $expires_at
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 * @property-read AlumniProfile $alumniProfile
 * @property-read User $recommender
 */
class RecommendationRequest extends Model
{
    /** @use HasFactory<RecommendationRequestFactory> */
    use HasFactory;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'status' => RecommendationStatus::class,
            'responded_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    /**
     * Waiting for an answer and not yet expired (the red dot).
     *
     * @param  Builder<RecommendationRequest>  $query
     */
    public function scopeAwaitingResponse(Builder $query): void
    {
        $query->where('status', RecommendationStatus::Pending)->where('expires_at', '>', now());
    }

    public function isAwaitingResponse(): bool
    {
        return $this->status === RecommendationStatus::Pending && $this->expires_at->isFuture();
    }

    /**
     * What the applicant may see: approved, pending, or "unavailable" for
     * skipped, expired (also overdue pending) and cancelled alike.
     */
    public function displayStatus(): string
    {
        return match (true) {
            $this->status === RecommendationStatus::Approved => 'approved',
            $this->isAwaitingResponse() => 'pending',
            default => 'unavailable',
        };
    }

    /**
     * @return BelongsTo<AlumniProfile, $this>
     */
    public function alumniProfile(): BelongsTo
    {
        return $this->belongsTo(AlumniProfile::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function recommender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recommender_id');
    }
}
