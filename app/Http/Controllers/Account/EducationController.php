<?php

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use App\Models\Education;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/**
 * Other education outside PNL.
 */
class EducationController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $request->user()->educations()->create($this->validated($request));

        return back()->with('success', 'Profil berhasil disimpan.');
    }

    public function update(Request $request, Education $education): RedirectResponse
    {
        abort_unless($education->user_id === $request->user()->id, 403);

        $education->update($this->validated($request));

        return back()->with('success', 'Profil berhasil disimpan.');
    }

    public function destroy(Request $request, Education $education): RedirectResponse
    {
        abort_unless($education->user_id === $request->user()->id, 403);

        $education->delete();

        return back()->with('success', 'Data berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        $max = now()->year + 7;

        return $request->validate([
            'institution' => ['required', 'string', 'max:150'],
            'degree' => ['nullable', 'string', 'max:50'],
            'field_of_study' => ['nullable', 'string', 'max:150'],
            'start_year' => ['nullable', 'integer', 'min:1950', "max:{$max}"],
            'end_year' => ['nullable', 'integer', 'min:1950', "max:{$max}", ...($request->filled('start_year') ? ['gte:start_year'] : [])],
        ], attributes: [
            'institution' => 'Institusi',
            'degree' => 'Jenjang',
            'field_of_study' => 'Jurusan/bidang studi',
            'start_year' => 'Tahun mulai',
            'end_year' => 'Tahun selesai',
        ]) + [
            'degree' => null, 'field_of_study' => null, 'start_year' => null, 'end_year' => null,
        ];
    }
}
