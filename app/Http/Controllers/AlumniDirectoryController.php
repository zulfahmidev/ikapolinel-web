<?php

namespace App\Http\Controllers;

use App\Enums\AlumniStatus;
use App\Models\AlumniProfile;
use App\Models\Major;
use App\Models\StudyProgram;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * `/alumni`: directory for verified alumni only (docs/DESIGN.md 4.6).
 * Guests and everyone else get an invitation page instead.
 */
class AlumniDirectoryController extends Controller
{
    public function index(Request $request): Response
    {
        $viewer = $request->user();

        if ($viewer === null || ! $viewer->isVerifiedAlumni()) {
            return Inertia::render('alumni/gate', [
                'reason' => $viewer === null ? 'guest' : 'unverified',
                'alumniStatus' => $viewer?->alumniProfile?->status->value,
            ]);
        }

        $filters = $request->validate([
            'major_id' => ['nullable', 'integer'],
            'study_program_id' => ['nullable', 'integer'],
            'entry_year' => ['nullable', 'integer'],
            'graduation_year' => ['nullable', 'integer'],
            'city' => ['nullable', 'string', 'max:100'],
            'q' => ['nullable', 'string', 'max:100'],
        ]);
        $city = trim((string) ($filters['city'] ?? ''));
        $q = trim((string) ($filters['q'] ?? ''));
        $like = fn (string $value) => '%'.addcslashes(mb_strtolower($value), '%_\\').'%';

        $alumni = User::query()
            ->whereHas('alumniProfile', fn (Builder $query) => $query
                ->where('status', AlumniStatus::Verified)
                ->when($filters['major_id'] ?? null, fn (Builder $q, $id) => $q->where('major_id', $id))
                ->when($filters['study_program_id'] ?? null, fn (Builder $q, $id) => $q->where('study_program_id', $id))
                ->when($filters['entry_year'] ?? null, fn (Builder $q, $year) => $q->where('entry_year', $year))
                ->when($filters['graduation_year'] ?? null, fn (Builder $q, $year) => $q->where('graduation_year', $year)))
            // Hidden only by an explicit opt-out; a missing profile row means the default (listed).
            ->whereDoesntHave('profile', fn (Builder $query) => $query->where('show_in_directory', false))
            ->when($city !== '', fn (Builder $query) => $query->whereHas('profile', fn (Builder $p) => $p->whereRaw('LOWER(city) LIKE ?', [$like($city)])))
            ->when($q !== '', fn (Builder $query) => $query->where(fn (Builder $w) => $w
                ->whereRaw('LOWER(name) LIKE ?', [$like($q)])
                ->orWhereHas('workExperiences', fn (Builder $e) => $e->whereRaw('LOWER(company) LIKE ?', [$like($q)]))
                ->orWhereHas('profile', fn (Builder $p) => $p->whereRaw('LOWER(CAST(skills AS CHAR)) LIKE ?', [$like($q)]))))
            ->with(['profile', 'alumniProfile.studyProgram'])
            ->orderBy('name')
            ->orderBy('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (User $user) => self::card($user));

        return Inertia::render('alumni/index', [
            'alumni' => $alumni,
            'filters' => [
                'major_id' => isset($filters['major_id']) ? (int) $filters['major_id'] : null,
                'study_program_id' => isset($filters['study_program_id']) ? (int) $filters['study_program_id'] : null,
                'entry_year' => isset($filters['entry_year']) ? (int) $filters['entry_year'] : null,
                'graduation_year' => isset($filters['graduation_year']) ? (int) $filters['graduation_year'] : null,
                'city' => $city,
                'q' => $q,
            ],
            'options' => [
                'majors' => Major::query()->orderBy('name')->get(['id', 'name'])
                    ->map(fn (Major $m) => ['value' => $m->id, 'label' => $m->name]),
                // All programmes (inactive ones too: old alumni studied there).
                'studyPrograms' => StudyProgram::query()->orderBy('name')->get(['id', 'name', 'major_id'])
                    ->map(fn (StudyProgram $s) => ['value' => $s->id, 'label' => $s->name, 'major_id' => $s->major_id]),
                'years' => $this->years(),
            ],
        ]);
    }

    /**
     * Directory card: public profile basics only — never NIM or contacts.
     *
     * @return array<string, mixed>
     */
    public static function card(User $user): array
    {
        /** @var AlumniProfile $alumni */
        $alumni = $user->alumniProfile;

        return [
            'username' => $user->username,
            'name' => $user->name,
            'photo_url' => $user->profile?->photoUrl(),
            'cover_url' => $user->profile?->coverUrl(),
            'headline' => $user->profile?->headline,
            'city' => $user->profile?->city,
            'study_program' => $alumni->studyProgram->name,
            'level' => $alumni->studyProgram->level->value,
            'entry_year' => $alumni->entry_year,
        ];
    }

    /**
     * @return list<int> Years from the earliest verified intake to now, newest first.
     */
    private function years(): array
    {
        $first = (int) (AlumniProfile::query()->verified()->min('entry_year') ?: now()->year);

        return range(now()->year, min($first, now()->year));
    }
}
