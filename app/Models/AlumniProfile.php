<?php

namespace App\Models;

use App\Enums\AlumniStatus;
use Carbon\CarbonImmutable;
use Database\Factories\AlumniProfileFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * "Pendidikan di PNL" plus the alumni verification status. A user is an
 * alumnus only while `status` is `verified` (docs/DESIGN.md 4.7).
 *
 * @property int $id
 * @property int $user_id
 * @property string|null $nim
 * @property int $major_id
 * @property int $study_program_id
 * @property int $entry_year
 * @property int $graduation_year
 * @property AlumniStatus $status
 * @property CarbonImmutable|null $submitted_at
 * @property CarbonImmutable|null $verified_at
 * @property string|null $verified_via
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 * @property-read User $user
 * @property-read Major $major
 * @property-read StudyProgram $studyProgram
 */
#[Fillable(['nim', 'major_id', 'study_program_id', 'entry_year', 'graduation_year'])]
class AlumniProfile extends Model
{
    /** @use HasFactory<AlumniProfileFactory> */
    use HasFactory;

    protected $attributes = [
        'status' => 'unverified',
    ];

    protected function casts(): array
    {
        return [
            'status' => AlumniStatus::class,
            'entry_year' => 'integer',
            'graduation_year' => 'integer',
            'submitted_at' => 'datetime',
            'verified_at' => 'datetime',
        ];
    }

    /**
     * @param  Builder<AlumniProfile>  $query
     */
    public function scopeVerified(Builder $query): void
    {
        $query->where('status', AlumniStatus::Verified);
    }

    public function isVerified(): bool
    {
        return $this->status === AlumniStatus::Verified;
    }

    /**
     * Required before applying for verification; NIM is optional.
     */
    public function hasCompletePnlEducation(): bool
    {
        return filled($this->major_id)
            && filled($this->study_program_id)
            && filled($this->entry_year)
            && filled($this->graduation_year);
    }

    /**
     * Every request ever made for this profile (all applications).
     *
     * @return HasMany<RecommendationRequest, $this>
     */
    public function recommendationRequests(): HasMany
    {
        return $this->hasMany(RecommendationRequest::class);
    }

    /**
     * Requests of the current application: created (or re-asked) since the
     * last submission. Older rows stay as history.
     *
     * @return HasMany<RecommendationRequest, $this>
     */
    public function currentRequests(): HasMany
    {
        return $this->recommendationRequests()
            ->when($this->submitted_at, fn ($q, $at) => $q->where('created_at', '>=', $at))
            ->orderBy('id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<Major, $this>
     */
    public function major(): BelongsTo
    {
        return $this->belongsTo(Major::class);
    }

    /**
     * @return BelongsTo<StudyProgram, $this>
     */
    public function studyProgram(): BelongsTo
    {
        return $this->belongsTo(StudyProgram::class);
    }
}
