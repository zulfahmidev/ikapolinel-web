<?php

namespace App\Http\Controllers\Account;

use App\Enums\EmploymentType;
use App\Http\Controllers\Controller;
use App\Models\WorkExperience;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class WorkExperienceController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $request->user()->workExperiences()->create($this->validated($request));

        return back()->with('success', __('profile.saved'));
    }

    public function update(Request $request, WorkExperience $experience): RedirectResponse
    {
        abort_unless($experience->user_id === $request->user()->id, 403);

        $experience->update($this->validated($request));

        return back()->with('success', __('profile.saved'));
    }

    public function destroy(Request $request, WorkExperience $experience): RedirectResponse
    {
        abort_unless($experience->user_id === $request->user()->id, 403);

        $experience->delete();

        return back()->with('success', __('profile.deleted'));
    }

    /**
     * Month pickers send `YYYY-MM`; stored as the first day of the month.
     *
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        $current = $request->boolean('is_current');

        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'company' => ['required', 'string', 'max:150'],
            'employment_type' => ['nullable', Rule::enum(EmploymentType::class)],
            'location' => ['nullable', 'string', 'max:100'],
            'start_date' => ['required', 'date_format:Y-m', 'before_or_equal:'.now()->format('Y-m')],
            'end_date' => [Rule::requiredIf(! $current), 'nullable', 'date_format:Y-m', 'after_or_equal:start_date'],
            'is_current' => ['nullable', 'boolean'],
            'description' => ['nullable', 'string', 'max:2000'],
        ], attributes: collect(['title', 'company', 'employment_type', 'location', 'start_date', 'end_date', 'is_current', 'description'])
            ->mapWithKeys(fn (string $field) => [$field => __("profile.experience.fields.{$field}")])->all());

        return [
            ...$data,
            'start_date' => $data['start_date'].'-01',
            'end_date' => $current ? null : $data['end_date'].'-01',
            'is_current' => $current,
        ];
    }
}
