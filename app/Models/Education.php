<?php

namespace App\Models;

use Database\Factories\EducationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Other education outside PNL (e.g. a later S1/S2).
 *
 * @property int $id
 * @property int $user_id
 * @property string $institution
 * @property string|null $degree
 * @property string|null $field_of_study
 * @property int|null $start_year
 * @property int|null $end_year
 * @property-read User $user
 */
#[Fillable(['institution', 'degree', 'field_of_study', 'start_year', 'end_year'])]
class Education extends Model
{
    /** @use HasFactory<EducationFactory> */
    use HasFactory;

    protected $table = 'educations';

    protected function casts(): array
    {
        return [
            'start_year' => 'integer',
            'end_year' => 'integer',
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
