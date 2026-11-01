<?php

namespace App\Models;

use App\Enums\EmploymentType;
use Carbon\CarbonImmutable;
use Database\Factories\WorkExperienceFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Dates hold the first day of the month (the form picks month + year).
 *
 * @property int $id
 * @property int $user_id
 * @property string $title
 * @property string $company
 * @property EmploymentType|null $employment_type
 * @property string|null $location
 * @property CarbonImmutable $start_date
 * @property CarbonImmutable|null $end_date
 * @property bool $is_current
 * @property string|null $description
 * @property-read User $user
 */
#[Fillable(['title', 'company', 'employment_type', 'location', 'start_date', 'end_date', 'is_current', 'description'])]
class WorkExperience extends Model
{
    /** @use HasFactory<WorkExperienceFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'employment_type' => EmploymentType::class,
            'start_date' => 'date',
            'end_date' => 'date',
            'is_current' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
