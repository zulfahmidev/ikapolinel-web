<?php

namespace App\Http\Controllers\Account;

use App\Enums\AlumniStatus;
use App\Enums\Gender;
use App\Enums\ImagePreset;
use App\Http\Controllers\Controller;
use App\Models\AlumniProfile;
use App\Models\User;
use App\Services\ImageUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Saves one profile section at a time (`PUT /profile/{section}`).
 */
class ProfileSectionController extends Controller
{
    public const SECTIONS = ['header', 'about', 'pnl-education', 'skills', 'contact'];

    /** Social networks a profile can link to (LinkedIn and website have own columns). */
    public const SOCIAL_NETWORKS = ['instagram', 'facebook', 'x', 'tiktok', 'youtube', 'github'];

    public const MAX_SKILLS = 20;

    public function __construct(private ImageUploadService $images) {}

    public function update(Request $request, string $section): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        match ($section) {
            'header' => $this->header($request, $user),
            'about' => $this->about($request, $user),
            'pnl-education' => $this->pnlEducation($request, $user),
            'skills' => $this->skills($request, $user),
            'contact' => $this->contact($request, $user),
            default => abort(404),
        };

        return back()->with('success', 'Profil berhasil disimpan.');
    }

    private function header(Request $request, User $user): void
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'headline' => ['nullable', 'string', 'max:150'],
            'city' => ['nullable', 'string', 'max:100'],
            'province' => ['nullable', 'string', 'max:100'],
            'gender' => ['nullable', Rule::enum(Gender::class)],
            'birth_date' => ['nullable', 'date', 'after:1940-01-01', 'before:today'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'cover' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'remove_photo' => ['nullable', 'boolean'],
            'remove_cover' => ['nullable', 'boolean'],
        ], attributes: $this->attributes());

        $profile = $user->profileOrCreate();
        $old = ['photo_path' => $profile->photo_path, 'cover_path' => $profile->cover_path];

        $user->update(['name' => $data['name']]);
        $profile->fill(Arr::only($data, ['headline', 'city', 'province', 'gender', 'birth_date']));

        if ($photo = $request->file('photo')) {
            $profile->photo_path = $this->images->store($photo, ImagePreset::ProfilePhoto);
        } elseif ($request->boolean('remove_photo')) {
            $profile->photo_path = null;
        }

        if ($cover = $request->file('cover')) {
            $profile->cover_path = $this->images->store($cover, ImagePreset::ProfileCover);
        } elseif ($request->boolean('remove_cover')) {
            $profile->cover_path = null;
        }

        $profile->save();

        foreach ($old as $column => $path) {
            if ($path !== $profile->{$column}) {
                $this->images->delete($path);
            }
        }
    }

    private function about(Request $request, User $user): void
    {
        $data = $request->validate([
            'about' => ['nullable', 'string', 'max:2000'],
        ], attributes: $this->attributes());

        $user->profileOrCreate()->update(['about' => $data['about'] ?? null]);
    }

    private function pnlEducation(Request $request, User $user): void
    {
        // Recommenders are confirming this data; it stays fixed while pending.
        if ($user->alumniProfile?->status === AlumniStatus::Pending) {
            throw ValidationException::withMessages(['major_id' => 'Data ini tidak dapat diubah selama pengajuan verifikasi berjalan.']);
        }

        $year = now()->year;

        $data = $request->validate([
            'major_id' => ['required', 'integer', Rule::exists('majors', 'id')],
            'study_program_id' => ['required', 'integer', Rule::exists('study_programs', 'id')->where('major_id', $request->integer('major_id'))],
            'entry_year' => ['required', 'integer', 'min:1980', "max:{$year}"],
            'graduation_year' => ['required', 'integer', 'gte:entry_year', "max:{$year}"],
            'nim' => ['nullable', 'string', 'max:30'],
        ], attributes: $this->attributes());

        // NIM is optional and not unique (docs/DESIGN.md 4.7).
        $data['nim'] = filled($data['nim'] ?? null) ? trim($data['nim']) : null;

        $alumni = $user->alumniProfile ?? new AlumniProfile(['user_id' => $user->id]);
        $alumni->user_id = $user->id;
        $alumni->fill($data)->save();
        $user->setRelation('alumniProfile', $alumni);
    }

    private function skills(Request $request, User $user): void
    {
        // Trimmed, empty and case-insensitive duplicates dropped before counting.
        $skills = collect((array) $request->input('skills', []))
            ->filter(fn ($skill) => is_string($skill))
            ->map(fn (string $skill) => Str::squish($skill))
            ->filter()
            ->unique(fn (string $skill) => Str::lower($skill))
            ->values()
            ->all();

        $request->merge(['skills' => $skills]);
        $request->validate([
            'skills' => ['array', 'max:'.self::MAX_SKILLS],
            'skills.*' => ['string', 'max:50'],
        ], attributes: $this->attributes());

        $user->profileOrCreate()->update(['skills' => $skills === [] ? null : $skills]);
    }

    private function contact(Request $request, User $user): void
    {
        $links = $request->input('social_links');
        $request->merge([
            'social_links' => is_array($links) ? array_filter($links, fn ($v) => is_string($v) && trim($v) !== '') : null,
        ]);

        $data = $request->validate([
            'phone' => ['nullable', 'string', 'max:30', 'regex:/^\+?[0-9 ()\-]{6,30}$/'],
            'linkedin_url' => ['nullable', 'url:http,https', 'max:255'],
            'website_url' => ['nullable', 'url:http,https', 'max:255'],
            'social_links' => ['nullable', 'array:'.implode(',', self::SOCIAL_NETWORKS)],
            'social_links.*' => ['url:http,https', 'max:255'],
        ], attributes: $this->attributes());

        $user->profileOrCreate()->update([
            'phone' => $data['phone'] ?? null,
            'linkedin_url' => $data['linkedin_url'] ?? null,
            'website_url' => $data['website_url'] ?? null,
            'social_links' => ($data['social_links'] ?? []) ?: null,
        ]);
    }

    /**
     * @return array<string, string>
     */
    private function attributes(): array
    {
        return [
            'name' => 'Nama lengkap',
            'headline' => 'Headline',
            'city' => 'Kota domisili',
            'province' => 'Provinsi',
            'gender' => 'Jenis kelamin',
            'birth_date' => 'Tanggal lahir',
            'photo' => 'Foto profil',
            'cover' => 'Foto sampul',
            'about' => 'Tentang',
            'major_id' => 'Jurusan',
            'study_program_id' => 'Program studi',
            'entry_year' => 'Tahun masuk',
            'graduation_year' => 'Tahun lulus',
            'nim' => 'NIM',
            'skills' => 'Keahlian',
            'phone' => 'No. HP/WhatsApp',
            'linkedin_url' => 'LinkedIn',
            'website_url' => 'Website',
            'social_links' => 'Media sosial',
            'skills.*' => 'Keahlian',
            'social_links.*' => 'Tautan media sosial',
        ];
    }
}
